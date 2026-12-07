/**
 * Phase 2: real Gemini. Client falls back to famous quotes on 502.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isEmotion, pickEmotionFromText } from './_lib/emotions'
import {
  FALLBACK_GEMINI_MODEL,
  PRIMARY_GEMINI_MODEL,
  generateQuoteWithGemini,
} from './_lib/gemini'
import { checkRateLimit } from './_lib/rateLimit'
import { EXTREME_RESPONSE_MESSAGE, detectExtreme } from './_lib/safety'
import { mapEmotionToTheme } from './_lib/themes'
import type { ApiBlocked, ApiError, Emotion, QuoteResponse } from './_lib/types'

interface GenerateQuoteBody {
  userText?: unknown
  emotionHint?: unknown
}

interface ParsedGeminiOutput {
  quote?: unknown
  emotion?: unknown
  usedSpecificDetail?: unknown
}

function parseBody(rawBody: unknown): GenerateQuoteBody | null {
  if (typeof rawBody === 'string') {
    try {
      const parsed: unknown = JSON.parse(rawBody)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as GenerateQuoteBody
      }
      return null
    } catch {
      return null
    }
  }

  if (rawBody && typeof rawBody === 'object' && !Array.isArray(rawBody)) {
    return rawBody as GenerateQuoteBody
  }

  return null
}

function extractClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string') {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  } else if (Array.isArray(forwarded) && forwarded.length > 0) {
    const first = forwarded[0]?.split(',')[0]?.trim()
    if (first) return first
  }

  return req.socket?.remoteAddress ?? 'unknown'
}

function sendGenerationFailed(res: VercelResponse): void {
  const body: ApiError = { error: 'GENERATION_FAILED', isFallback: true }
  res.status(502).json(body)
}

function truncateQuoteAtSentence(text: string, maxLength = 400): string {
  if (text.length <= maxLength) {
    return text
  }
  const slice = text.slice(0, maxLength)
  const cutIdx = Math.max(slice.lastIndexOf('।'), slice.lastIndexOf('?'))
  if (cutIdx >= 5) {
    return slice.slice(0, cutIdx + 1).trim()
  }
  const lastSpace = slice.lastIndexOf(' ')
  if (lastSpace >= 5) {
    return slice.slice(0, lastSpace).trim()
  }
  return slice.trim()
}

interface RetrySuccess {
  parsed: ParsedGeminiOutput
  quote: string
  latencyMs: number
}

async function callWithRetry(
  apiKey: string,
  trimmedText: string,
  validHint?: Emotion,
): Promise<RetrySuccess | null> {
  const tokenBudgets = [800, 1000]
  const upstreamBackoffs = [500, 1500]
  let upstreamRetries = 0
  let currentModel: string = PRIMARY_GEMINI_MODEL

  for (let attempt = 0; attempt < tokenBudgets.length; attempt += 1) {
    const maxOutputTokens = tokenBudgets[attempt]

    let result: { text: string; latencyMs: number } | null = null
    while (true) {
      const attemptStart = Date.now()
      try {
        result = await generateQuoteWithGemini(
          apiKey,
          trimmedText,
          validHint,
          25_000,
          maxOutputTokens,
          currentModel,
        )
        break
      } catch (err: unknown) {
        const isAbortError = err instanceof Error && err.name === 'AbortError'
        const rawStatus =
          err && typeof err === 'object' && 'status' in err
            ? (err as { status?: unknown }).status
            : undefined
        const errStatus = typeof rawStatus === 'number' ? rawStatus : undefined

        console.error({
          reason: 'UPSTREAM',
          status: errStatus ?? null,
          latency_ms: Date.now() - attemptStart,
        })

        const isTransientUpstream =
          !isAbortError &&
          (errStatus === 503 ||
            errStatus === 429 ||
            errStatus === 500 ||
            errStatus === 502 ||
            errStatus === 504 ||
            errStatus === undefined)

        if (isTransientUpstream && upstreamRetries < upstreamBackoffs.length) {
          const delayMs = upstreamBackoffs[upstreamRetries]
          upstreamRetries += 1
          currentModel = FALLBACK_GEMINI_MODEL
          await new Promise((resolve) => setTimeout(resolve, delayMs))
          continue
        }
        return null
      }
    }

    if (!result) {
      return null
    }

    let parsed: ParsedGeminiOutput | null = null
    try {
      const raw: unknown = JSON.parse(result.text)
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        parsed = raw as ParsedGeminiOutput
      }
    } catch {
      parsed = null
    }

    if (!parsed) {
      console.error({
        reason: 'JSON_PARSE',
        latency_ms: result.latencyMs,
      })
      if (attempt < tokenBudgets.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1500))
        continue
      }
      return null
    }

    const trimmedQuote =
      typeof parsed.quote === 'string' ? parsed.quote.trim() : ''
    if (trimmedQuote.length < 5) {
      console.error({
        reason: 'EMPTY',
        latency_ms: result.latencyMs,
      })
      if (attempt < tokenBudgets.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 1500))
        continue
      }
      return null
    }

    return {
      parsed,
      quote: trimmedQuote,
      latencyMs: result.latencyMs,
    }
  }

  return null
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    const body: ApiError = { error: 'METHOD_NOT_ALLOWED' }
    res.status(405).json(body)
    return
  }

  const parsedBody = parseBody(req.body)
  if (!parsedBody || typeof parsedBody.userText !== 'string') {
    const body: ApiError = { error: 'INVALID_INPUT' }
    res.status(400).json(body)
    return
  }

  const trimmedText = parsedBody.userText.trim()
  if (trimmedText.length < 3 || trimmedText.length > 500) {
    const body: ApiError = { error: 'INVALID_INPUT' }
    res.status(400).json(body)
    return
  }

  const ip = extractClientIp(req)
  const rate = checkRateLimit(ip)
  if (!rate.ok) {
    res.setHeader('Retry-After', String(rate.retryAfter))
    const body: ApiError = {
      error: 'RATE_LIMITED',
      message: 'Too many requests. Please try again shortly.',
    }
    res.status(429).json(body)
    return
  }

  if (detectExtreme(trimmedText)) {
    const blocked: ApiBlocked = {
      blocked: true,
      reason: 'extreme',
      message: EXTREME_RESPONSE_MESSAGE,
    }
    res.status(200).json(blocked)
    return
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) {
    const body: ApiError = { error: 'CONFIG_MISSING' }
    res.status(500).json(body)
    return
  }

  const validHint: Emotion | undefined = isEmotion(parsedBody.emotionHint)
    ? parsedBody.emotionHint
    : undefined

  try {
    const outcome = await callWithRetry(apiKey, trimmedText, validHint)
    if (!outcome) {
      sendGenerationFailed(res)
      return
    }

    const finalQuote = truncateQuoteAtSentence(outcome.quote, 400)
    if (finalQuote.length < 5) {
      sendGenerationFailed(res)
      return
    }

    if (detectExtreme(finalQuote)) {
      sendGenerationFailed(res)
      return
    }

    const emotion: Emotion = validHint
      ? validHint
      : isEmotion(outcome.parsed.emotion)
        ? outcome.parsed.emotion
        : pickEmotionFromText(trimmedText)

    console.info(
      JSON.stringify({
        ip,
        emotion,
        latency_ms: outcome.latencyMs,
        usedSpecificDetail:
          typeof outcome.parsed.usedSpecificDetail === 'string'
            ? outcome.parsed.usedSpecificDetail
            : null,
        fallback: false,
      }),
    )

    const quoteResponse: QuoteResponse = {
      quote: finalQuote,
      emotion,
      suggestedTheme: mapEmotionToTheme(emotion),
      isFallback: false,
    }
    res.status(200).json(quoteResponse)
  } catch {
    sendGenerationFailed(res)
  }
}

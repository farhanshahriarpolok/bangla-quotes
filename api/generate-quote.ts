/**
 * Phase 2: real Gemini. Client falls back to famous quotes on 502.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isEmotion, pickEmotionFromText } from './_lib/emotions'
import { generateQuoteWithGemini } from './_lib/gemini'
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
    const result = await generateQuoteWithGemini(apiKey, trimmedText, validHint)

    let parsed: ParsedGeminiOutput
    try {
      const raw: unknown = JSON.parse(result.text)
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
        sendGenerationFailed(res)
        return
      }
      parsed = raw as ParsedGeminiOutput
    } catch {
      sendGenerationFailed(res)
      return
    }

    if (typeof parsed.quote !== 'string') {
      sendGenerationFailed(res)
      return
    }

    const trimmedQuote = parsed.quote.trim()
    if (trimmedQuote.length < 5 || trimmedQuote.length > 300) {
      sendGenerationFailed(res)
      return
    }

    if (detectExtreme(trimmedQuote)) {
      sendGenerationFailed(res)
      return
    }

    const emotion: Emotion = validHint
      ? validHint
      : isEmotion(parsed.emotion)
        ? parsed.emotion
        : pickEmotionFromText(trimmedText)

    console.info(
      JSON.stringify({
        ip,
        emotion,
        latency_ms: result.latencyMs,
        usedSpecificDetail:
          typeof parsed.usedSpecificDetail === 'string'
            ? parsed.usedSpecificDetail
            : null,
        fallback: false,
      }),
    )

    const quoteResponse: QuoteResponse = {
      quote: trimmedQuote,
      emotion,
      suggestedTheme: mapEmotionToTheme(emotion),
      isFallback: false,
    }
    res.status(200).json(quoteResponse)
  } catch {
    sendGenerationFailed(res)
  }
}

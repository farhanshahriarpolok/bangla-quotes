/**
 * Phase 1 stub. No LLM call. Phase 2 replaces stub.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isEmotion, pickEmotionFromText } from './_lib/emotions'
import { checkRateLimit } from './_lib/rateLimit'
import { EXTREME_RESPONSE_MESSAGE, detectExtreme } from './_lib/safety'
import { makeStubQuote } from './_lib/stub'
import type { ApiBlocked, ApiError, Emotion, QuoteResponse } from './_lib/types'

interface GenerateQuoteBody {
  userText?: unknown
  emotionHint?: unknown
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

export default function handler(
  req: VercelRequest,
  res: VercelResponse,
): void {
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

  const emotion: Emotion =
    parsedBody.emotionHint && isEmotion(parsedBody.emotionHint)
      ? parsedBody.emotionHint
      : pickEmotionFromText(trimmedText)

  const quoteResponse: QuoteResponse = makeStubQuote(emotion)
  res.status(200).json(quoteResponse)
}

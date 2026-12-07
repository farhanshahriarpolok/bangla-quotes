import type { Emotion } from '../types'

const REQUEST_TIMEOUT_MS = 20_000

export interface GenerateQuoteOptions {
  userText: string
  emotionHint?: Emotion
  signal?: AbortSignal
}

export type GenerateQuoteReason =
  | 'INVALID_INPUT'
  | 'RATE_LIMITED'
  | 'CONFIG_MISSING'
  | 'GENERATION_FAILED'
  | 'DEV_API_ERROR'
  | 'NETWORK'

export type GenerateQuoteResult =
  | { kind: 'ok'; quote: string; emotion: Emotion; suggestedTheme: string }
  | { kind: 'blocked'; message: string }
  | { kind: 'fallback'; reason: GenerateQuoteReason }
  | { kind: 'error'; reason: GenerateQuoteReason }

export async function generateQuote(
  opts: GenerateQuoteOptions,
): Promise<GenerateQuoteResult> {
  const controller = new AbortController()
  const onExternalAbort = () => {
    controller.abort()
  }

  if (opts.signal) {
    if (opts.signal.aborted) {
      controller.abort()
    } else {
      opts.signal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }

  const timerId = setTimeout(() => {
    controller.abort()
  }, REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch('/api/generate-quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userText: opts.userText,
        ...(opts.emotionHint ? { emotionHint: opts.emotionHint } : {}),
      }),
      signal: controller.signal,
    })

    let data: Record<string, unknown> | null = null
    try {
      const parsed: unknown = await response.json()
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        data = parsed as Record<string, unknown>
      }
    } catch {
      data = null
    }

    if (response.status === 200) {
      if (typeof data?.quote === 'string') {
        return {
          kind: 'ok',
          quote: data.quote,
          emotion: data.emotion as Emotion,
          suggestedTheme:
            typeof data.suggestedTheme === 'string' ? data.suggestedTheme : '',
        }
      }

      if (data?.blocked === true) {
        return {
          kind: 'blocked',
          message: typeof data.message === 'string' ? data.message : '',
        }
      }

      if (data?.isFallback === true) {
        return { kind: 'fallback', reason: 'GENERATION_FAILED' }
      }

      return { kind: 'fallback', reason: 'NETWORK' }
    }

    if (response.status === 400) {
      return {
        kind: 'error',
        reason: 'INVALID_INPUT',
      }
    }

    if (response.status === 429) {
      return { kind: 'fallback', reason: 'RATE_LIMITED' }
    }

    if (response.status === 500) {
      return {
        kind: 'error',
        reason:
          data?.error === 'CONFIG_MISSING' ? 'CONFIG_MISSING' : 'DEV_API_ERROR',
      }
    }

    if (response.status === 502 || data?.isFallback === true) {
      return { kind: 'fallback', reason: 'GENERATION_FAILED' }
    }

    return { kind: 'fallback', reason: 'NETWORK' }
  } catch {
    return { kind: 'fallback', reason: 'NETWORK' }
  } finally {
    clearTimeout(timerId)
    if (opts.signal) {
      opts.signal.removeEventListener('abort', onExternalAbort)
    }
  }
}

import { GoogleGenAI, Type } from '@google/genai'
import { EMOTIONS } from './emotions'
import { SYSTEM_PROMPT, buildUserPrompt } from './prompt'
import type { Emotion } from './types'

export const PRIMARY_GEMINI_MODEL = 'gemini-3.5-flash-lite'
export const FALLBACK_GEMINI_MODEL = 'gemini-3.1-flash-lite'

export interface GeminiQuoteResult {
  text: string
  latencyMs: number
}

export async function generateQuoteWithGemini(
  apiKey: string,
  userText: string,
  emotionHint?: Emotion,
  timeoutMs = 25_000,
  maxOutputTokens = 800,
  model: string = PRIMARY_GEMINI_MODEL,
): Promise<GeminiQuoteResult> {
  const ai = new GoogleGenAI({ apiKey })
  const controller = new AbortController()
  const startedAt = Date.now()
  let timer: ReturnType<typeof setTimeout> | undefined

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      const err = new Error(`Gemini request timed out after ${timeoutMs}ms`)
      err.name = 'AbortError'
      reject(err)
    }, timeoutMs)
  })

  const requestPromise = ai.models.generateContent({
    model,
    contents: buildUserPrompt(userText, emotionHint),
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          quote: { type: Type.STRING },
          emotion: { type: Type.STRING, enum: [...EMOTIONS] },
          usedSpecificDetail: { type: Type.STRING },
        },
        required: ['quote', 'emotion'],
      },
      temperature: 0.9,
      maxOutputTokens,
      abortSignal: controller.signal,
    },
  })

  requestPromise.catch(() => undefined)

  try {
    const response = await Promise.race([requestPromise, timeoutPromise])
    const latencyMs = Date.now() - startedAt
    const text = typeof response.text === 'string' ? response.text : ''
    return { text, latencyMs }
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer)
    }
  }
}

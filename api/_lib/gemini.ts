import { GoogleGenAI, Type } from '@google/genai'
import { EMOTIONS } from './emotions'
import { SYSTEM_PROMPT, buildUserPrompt } from './prompt'
import type { Emotion } from './types'

export interface GeminiQuoteResult {
  text: string
  latencyMs: number
}

export async function generateQuoteWithGemini(
  apiKey: string,
  userText: string,
  emotionHint?: Emotion,
  timeoutMs = 15_000,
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
    model: 'gemini-3.5-flash-lite',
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
      temperature: 0.95,
      maxOutputTokens: 400,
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

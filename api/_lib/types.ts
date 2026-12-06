export type Emotion =
  | 'love'
  | 'loneliness'
  | 'sadness'
  | 'heartbreak'
  | 'nostalgia'
  | 'hope'
  | 'anger'
  | 'gratitude'
  | 'anxiety'
  | 'patriotism'

export interface GeneratedQuote {
  quote: string
  emotion: Emotion
  suggestedTheme: string
  isFallback: boolean
}

export interface QuoteResponse extends GeneratedQuote {}

export type ApiError = {
  error: string
  message?: string
}

export type ApiBlocked = {
  blocked: true
  reason: 'crisis'
  message: string
}

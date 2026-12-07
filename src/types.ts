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
  isFallback?: boolean
}

export type ApiBlocked = {
  blocked: true
  reason: 'extreme'
  message: string
}

export interface QuoteHistoryItem {
  text: string
  emotion: Emotion
  suggestedTheme?: string
  ts: number
}

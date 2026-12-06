import type { Emotion } from './types'

export type ThemeId = string

const DEFAULT_THEME_ID: ThemeId = 'dark-glass'

const EMOTION_TO_THEME: Record<Emotion, ThemeId> = {
  love: 'sunset',
  loneliness: 'midnight',
  sadness: 'ocean',
  heartbreak: 'midnight',
  nostalgia: 'vintage',
  hope: 'sunset',
  anger: 'neon',
  gratitude: 'vintage',
  anxiety: 'dark-glass',
  patriotism: 'neon',
}

export function mapEmotionToTheme(emotion: Emotion): ThemeId {
  return EMOTION_TO_THEME[emotion] ?? DEFAULT_THEME_ID
}

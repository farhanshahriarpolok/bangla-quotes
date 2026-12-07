import type { Emotion } from '../types'

export interface EmotionChip {
  id: Emotion
  labelBn: string
  emoji: string
}

export const EMOTION_CHIPS: EmotionChip[] = [
  { id: 'love', labelBn: 'ভালোবাসা', emoji: '💛' },
  { id: 'loneliness', labelBn: 'একাকীত্ব', emoji: '🌙' },
  { id: 'sadness', labelBn: 'দুঃখ', emoji: '🌧' },
  { id: 'heartbreak', labelBn: 'বিরহ', emoji: '💔' },
  { id: 'nostalgia', labelBn: 'নস্টালজিয়া', emoji: '📻' },
  { id: 'hope', labelBn: 'আশা', emoji: '🌅' },
  { id: 'anger', labelBn: 'রাগ', emoji: '🔥' },
  { id: 'gratitude', labelBn: 'কৃতজ্ঞতা', emoji: '🙏' },
  { id: 'anxiety', labelBn: 'উদ্বেগ', emoji: '🌫' },
  { id: 'patriotism', labelBn: 'দেশপ্রেম', emoji: '🇧🇩' },
]

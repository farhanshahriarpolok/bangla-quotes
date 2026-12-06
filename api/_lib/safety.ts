// Defensive filter only. Prevents generating poetic output for explicit self-harm intent. Not a user-facing feature.

export const EXTREME_KEYWORDS: string[] = [
  'আত্মহত্যা করব',
  'মরে যাব',
  'শেষ করে দেব',
  'kill myself',
  'end my life',
  'suicide plan',
]

export function detectExtreme(text: string): boolean {
  const normalized = text.trim().toLowerCase()
  if (!normalized) return false
  return EXTREME_KEYWORDS.some((keyword) =>
    normalized.includes(keyword.toLowerCase()),
  )
}

export const EXTREME_RESPONSE_MESSAGE =
  'এই মুহূর্তে এই কথা থেকে কিছু বানাচ্ছি না। আপনার অনুভূতি গুরুত্বপূর্ণ।'

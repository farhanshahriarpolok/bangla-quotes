import { BANGLA_QUOTES, type Quote } from '../data/quotes'

export function pickRandomFallback(excludeId?: string): Quote {
  if (BANGLA_QUOTES.length <= 1) {
    return BANGLA_QUOTES[0]
  }
  const pool = excludeId
    ? BANGLA_QUOTES.filter((item) => item.id !== excludeId)
    : BANGLA_QUOTES
  return pool[Math.floor(Math.random() * pool.length)]
}

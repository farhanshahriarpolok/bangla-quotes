import { describe, expect, it } from 'vitest'
import { BANGLA_QUOTES } from '../../data/quotes'

describe('fallback quotes dataset', () => {
  it('contains 24 quotes and each item has text and author properties', () => {
    expect(BANGLA_QUOTES).toHaveLength(24)

    for (const quote of BANGLA_QUOTES) {
      expect(quote).toHaveProperty('text')
      expect(quote).toHaveProperty('author')
      expect(typeof quote.text).toBe('string')
      expect(typeof quote.author).toBe('string')
      expect(quote.text.trim().length).toBeGreaterThan(0)
      expect(quote.author.trim().length).toBeGreaterThan(0)
    }
  })
})

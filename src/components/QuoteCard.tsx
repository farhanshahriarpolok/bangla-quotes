import { forwardRef, type ReactNode } from 'react'
import type { CardBackground } from '../data/backgrounds'

export type AspectRatio = '1:1' | '9:16'
export type QuoteFontFamily = 'sans' | 'tiro' | 'anek'
export type QuoteFontSize = 'sm' | 'md' | 'lg'

const FONT_FAMILY_CLASSES: Record<QuoteFontFamily, string> = {
  sans: 'font-sans',
  tiro: 'font-tiro',
  anek: 'font-anek',
}

const FONT_SIZE_CLASSES: Record<AspectRatio, Record<QuoteFontSize, string>> = {
  '1:1': {
    sm: 'text-xl sm:text-2xl',
    md: 'text-2xl sm:text-3xl',
    lg: 'text-3xl sm:text-4xl',
  },
  '9:16': {
    sm: 'text-lg sm:text-xl',
    md: 'text-xl sm:text-2xl',
    lg: 'text-2xl sm:text-3xl',
  },
}

const BANGLA_STOP_WORDS = new Set([
  'কিন্তু',
  'তাহলে',
  'আমাদের',
  'তোমার',
  'তোমাদের',
  'একটা',
  'একটি',
  'কোনো',
  'থাকবে',
  'থাকতে',
  'হয়েছে',
  'হয়েছিল',
  'পারে',
  'পারি',
  'করতে',
  'করেছে',
  'করার',
  'থেকে',
  'মধ্যে',
  'সাথে',
  'জন্য',
  'যেমন',
  'তেমন',
  'কখনো',
  'সবাই',
  'এখনো',
  'শুধু',
])

const BANGLA_CHAR_RE = /[\u0980-\u09FF]/
const TOKEN_PARTS_RE = /^([।,.;:!?"'“”‘’()—–-]*)(.+?)([।,.;:!?"'“”‘’()—–-]*)$/

function renderHighlightedQuote(text: string, isDark: boolean): ReactNode {
  if (!text) {
    return text
  }

  const accentClass = isDark
    ? 'font-bold text-white drop-shadow-sm'
    : 'font-bold text-slate-950'

  // Case 1: Multi-sentence quote (split by Bangla danda '।') -> highlight the final short punchline clause
  const sentenceSegments = text.match(/[^।]*।|[^।]+/g)
  if (sentenceSegments && sentenceSegments.length >= 2) {
    let lastMeaningfulIdx = -1
    let meaningfulCount = 0
    for (let i = 0; i < sentenceSegments.length; i++) {
      if (sentenceSegments[i].trim().length > 0) {
        meaningfulCount++
        lastMeaningfulIdx = i
      }
    }

    if (meaningfulCount >= 2 && lastMeaningfulIdx > 0) {
      const lastSeg = sentenceSegments[lastMeaningfulIdx]
      const trimmedLast = lastSeg.trim()
      if (
        trimmedLast.length >= 4 &&
        trimmedLast.length <= 45 &&
        trimmedLast.length < text.trim().length * 0.65
      ) {
        const prefix = sentenceSegments.slice(0, lastMeaningfulIdx).join('')
        const suffix = sentenceSegments.slice(lastMeaningfulIdx + 1).join('')
        const wsMatch = lastSeg.match(/^(\s*)([\s\S]*)$/)
        const leadingWs = wsMatch ? wsMatch[1] : ''
        const punchline = wsMatch ? wsMatch[2] : lastSeg

        return (
          <>
            {prefix}
            {leadingWs}
            <span className={accentClass}>{punchline}</span>
            {suffix}
          </>
        )
      }
    }
  }

  // Case 2: Single-sentence (or long final sentence) -> highlight 1-2 longest meaningful Bangla words (>= 5 chars)
  const tokens = text.split(/(\s+)/)
  const candidates: Array<{ index: number; score: number }> = []
  let wordCount = 0

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (!token || /^\s+$/.test(token)) {
      continue
    }
    wordCount++
    const parts = token.match(TOKEN_PARTS_RE)
    const core = parts ? parts[2] : token
    if (
      core.length >= 5 &&
      BANGLA_CHAR_RE.test(core) &&
      !BANGLA_STOP_WORDS.has(core)
    ) {
      candidates.push({ index: i, score: core.length })
    }
  }

  if (candidates.length === 0) {
    return text
  }

  const maxHighlights = wordCount >= 5 ? 2 : 1
  candidates.sort((a, b) => b.score - a.score || b.index - a.index)
  const highlightIndices = new Set(
    candidates.slice(0, maxHighlights).map((c) => c.index),
  )

  return tokens.map((token, idx) => {
    if (!highlightIndices.has(idx)) {
      return token
    }
    const parts = token.match(TOKEN_PARTS_RE)
    if (!parts) {
      return (
        <span key={idx} className={accentClass}>
          {token}
        </span>
      )
    }
    const [, lead, core, trail] = parts
    return (
      <span key={idx}>
        {lead}
        <span className={accentClass}>{core}</span>
        {trail}
      </span>
    )
  })
}

type QuoteCardProps = {
  quote: { text: string; author?: string }
  background: CardBackground
  aspectRatio: AspectRatio
  fontFamily: QuoteFontFamily
  fontSize: QuoteFontSize
}

export const QuoteCard = forwardRef<HTMLDivElement, QuoteCardProps>(
  ({ quote, background, aspectRatio, fontFamily, fontSize }, ref) => {
    const isStory = aspectRatio === '9:16'
    const aspectClasses = isStory
      ? 'aspect-[9/16] w-full max-w-[380px] flex flex-col p-4 sm:p-5'
      : 'aspect-square w-full max-w-[500px] flex flex-col p-4 sm:p-5'
    const fontFamilyClass = FONT_FAMILY_CLASSES[fontFamily]
    const fontSizeClass = FONT_SIZE_CLASSES[aspectRatio][fontSize]
    const innerRingClass = background.isDark
      ? 'ring-1 ring-inset ring-white/15'
      : 'ring-1 ring-inset ring-black/5'

    return (
      <div
        ref={ref}
        className={`relative overflow-hidden rounded-3xl shadow-2xl shadow-black/50 ${innerRingClass} transition-all duration-300 animate-fade-in-up ${aspectClasses} ${background.class}`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-[url('/noise.svg')] bg-repeat ${
            background.isDark
              ? 'opacity-20 mix-blend-overlay'
              : 'opacity-[0.07] mix-blend-multiply'
          }`}
        />
        <div
          className={`relative z-10 flex-1 w-full flex flex-col justify-center rounded-2xl border p-6 sm:p-8 ${
            background.isDark
              ? 'border-white/15 sm:border-white/20'
              : 'border-slate-900/10 sm:border-slate-900/15'
          }`}
        >
          <span
            aria-hidden="true"
            className={`text-7xl sm:text-8xl font-serif leading-none select-none pointer-events-none absolute top-3 left-4 sm:top-4 sm:left-5 transition-colors duration-300 ${
              background.isDark ? 'text-white/10' : 'text-slate-900/10'
            }`}
          >
            ❝
          </span>
          <div className="relative z-10">
            <blockquote
              className={`${fontFamilyClass} ${fontSizeClass} leading-relaxed tracking-[0.01em] text-center transition-colors duration-300 ${background.textColor}`}
            >
              {renderHighlightedQuote(quote.text, background.isDark)}
            </blockquote>
            {quote.author && quote.author.trim().length > 0 && (
              <div className="mt-6 text-right">
                <p
                  className={`font-sans italic text-sm tracking-wider pt-2 inline-block border-t transition-colors duration-300 ${
                    background.isDark
                      ? 'border-white/20 text-white/75'
                      : 'border-slate-900/20 text-slate-600'
                  }`}
                >
                  — {quote.author}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  },
)

QuoteCard.displayName = 'QuoteCard'

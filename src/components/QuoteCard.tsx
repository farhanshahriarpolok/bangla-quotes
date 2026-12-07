import { forwardRef } from 'react'
import { Quote as QuoteIcon } from 'lucide-react'
import type { Theme } from '../data/themes'

export type AspectRatio = '1:1' | '9:16'
export type QuoteFontFamily = 'sans' | 'tiro' | 'anek'
export type QuoteFontSize = 'sm' | 'md' | 'lg'
export type CardThemeMode = 'dark' | 'light'

const FONT_FAMILY_CLASSES: Record<QuoteFontFamily, string> = {
  sans: 'font-sans',
  tiro: 'font-tiro',
  anek: 'font-anek',
}

const FONT_SIZE_CLASSES: Record<AspectRatio, Record<QuoteFontSize, string>> = {
  '1:1': {
    sm: 'text-xl md:text-2xl',
    md: 'text-2xl md:text-3xl',
    lg: 'text-3xl md:text-4xl',
  },
  '9:16': {
    sm: 'text-lg md:text-xl',
    md: 'text-xl md:text-2xl',
    lg: 'text-2xl md:text-3xl',
  },
}

type QuoteCardProps = {
  quote: { text: string; author?: string }
  theme: Theme
  aspectRatio: AspectRatio
  fontFamily: QuoteFontFamily
  fontSize: QuoteFontSize
  themeMode?: CardThemeMode
}

export const QuoteCard = forwardRef<HTMLDivElement, QuoteCardProps>(
  ({ quote, theme, aspectRatio, fontFamily, fontSize, themeMode = 'dark' }, ref) => {
    const isStory = aspectRatio === '9:16'
    const isLight = themeMode === 'light'
    const aspectClasses = isStory
      ? 'aspect-[9/16] w-full max-w-[380px] flex flex-col justify-center p-7 md:p-9'
      : 'aspect-square w-full max-w-[500px] flex flex-col justify-center p-8 md:p-10'
    const fontFamilyClass = FONT_FAMILY_CLASSES[fontFamily]
    const fontSizeClass = FONT_SIZE_CLASSES[aspectRatio][fontSize]
    const surfaceClasses = isLight
      ? 'bg-[#FDFDFD] border-slate-200'
      : `${theme.bgGradient} ${theme.cardBg}`
    const quoteTextColor = isLight ? 'text-slate-800' : theme.textColor
    const authorTextColor = isLight ? 'text-slate-500' : theme.authorColor
    const iconColor = isLight ? 'text-slate-800 opacity-10' : `${theme.textColor} opacity-10`

    return (
      <div
        ref={ref}
        className={`relative overflow-hidden border rounded-3xl shadow-2xl transition-all duration-300 animate-fade-in-up ${aspectClasses} ${surfaceClasses}`}
      >
        <QuoteIcon
          aria-hidden="true"
          className={`absolute top-6 left-6 w-20 h-20 md:w-24 md:h-24 pointer-events-none select-none transition-colors duration-300 ${iconColor}`}
        />
        <div className="relative z-10">
          <blockquote
            className={`${fontFamilyClass} ${fontSizeClass} leading-relaxed text-center transition-colors duration-300 ${quoteTextColor}`}
          >
            {quote.text}
          </blockquote>
          {quote.author && quote.author.trim().length > 0 && (
            <p
              className={`font-sans text-base md:text-lg mt-6 text-right transition-colors duration-300 ${authorTextColor}`}
            >
              — {quote.author}
            </p>
          )}
        </div>
      </div>
    )
  },
)

QuoteCard.displayName = 'QuoteCard'

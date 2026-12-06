import { forwardRef } from 'react'
import { Quote as QuoteIcon } from 'lucide-react'
import type { Quote } from '../data/quotes'
import type { Theme } from '../data/themes'

export type AspectRatio = '1:1' | '9:16'

type QuoteCardProps = {
  quote: Quote
  theme: Theme
  aspectRatio: AspectRatio
}

export const QuoteCard = forwardRef<HTMLDivElement, QuoteCardProps>(
  ({ quote, theme, aspectRatio }, ref) => {
    const isStory = aspectRatio === '9:16'
    const aspectClasses = isStory
      ? 'aspect-[9/16] w-full max-w-[380px] flex flex-col justify-center p-7 md:p-9'
      : 'aspect-square w-full max-w-[500px] flex flex-col justify-center p-8 md:p-10'
    const quoteTextClasses = isStory
      ? 'text-xl md:text-2xl leading-relaxed'
      : 'text-2xl md:text-3xl leading-relaxed'

    return (
      <div
        ref={ref}
        className={`relative overflow-hidden border rounded-3xl shadow-2xl transition-all duration-300 ${aspectClasses} ${theme.bgGradient} ${theme.cardBg}`}
      >
        <QuoteIcon
          aria-hidden="true"
          className={`absolute top-6 left-6 w-20 h-20 md:w-24 md:h-24 pointer-events-none select-none transition-colors duration-300 ${theme.textColor} opacity-10`}
        />
        <div className="relative z-10">
          <blockquote
            className={`font-tiro ${quoteTextClasses} text-center transition-colors duration-300 ${theme.textColor}`}
          >
            {quote.text}
          </blockquote>
          <p
            className={`font-sans text-base md:text-lg mt-6 text-right transition-colors duration-300 ${theme.authorColor}`}
          >
            — {quote.author}
          </p>
        </div>
      </div>
    )
  },
)

QuoteCard.displayName = 'QuoteCard'

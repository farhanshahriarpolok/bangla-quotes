import { Quote as QuoteIcon } from 'lucide-react'
import type { Quote } from '../data/quotes'
import type { Theme } from '../data/themes'

type QuoteCardProps = {
  quote: Quote
  theme: Theme
}

export function QuoteCard({ quote, theme }: QuoteCardProps) {
  return (
    <article
      className={`relative overflow-hidden w-full max-w-2xl border rounded-3xl p-8 md:p-12 shadow-2xl transition-all duration-300 ${theme.bgGradient} ${theme.cardBg}`}
    >
      <QuoteIcon
        aria-hidden="true"
        className={`absolute top-6 left-6 w-20 h-20 md:w-24 md:h-24 pointer-events-none select-none transition-colors duration-300 ${theme.textColor} opacity-10`}
      />
      <div className="relative z-10">
        <blockquote
          className={`font-tiro text-2xl md:text-4xl leading-relaxed text-center transition-colors duration-300 ${theme.textColor}`}
        >
          {quote.text}
        </blockquote>
        <p
          className={`font-sans text-lg mt-6 text-right transition-colors duration-300 ${theme.authorColor}`}
        >
          — {quote.author}
        </p>
      </div>
    </article>
  )
}

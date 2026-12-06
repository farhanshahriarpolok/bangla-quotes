import { Quote as QuoteIcon } from 'lucide-react'
import type { Quote } from '../data/quotes'

type QuoteCardProps = {
  quote: Quote
}

export function QuoteCard({ quote }: QuoteCardProps) {
  return (
    <article className="relative overflow-hidden w-full max-w-2xl bg-slate-900/50 backdrop-blur-md border border-slate-800/80 rounded-3xl p-8 md:p-12 shadow-2xl">
      <QuoteIcon
        aria-hidden="true"
        className="absolute top-6 left-6 w-20 h-20 md:w-24 md:h-24 text-indigo-400/10 pointer-events-none select-none"
      />
      <div className="relative z-10">
        <blockquote className="font-tiro text-2xl md:text-4xl leading-relaxed text-center text-slate-100">
          {quote.text}
        </blockquote>
        <p className="font-sans text-lg text-slate-400 mt-6 text-right">
          — {quote.author}
        </p>
      </div>
    </article>
  )
}

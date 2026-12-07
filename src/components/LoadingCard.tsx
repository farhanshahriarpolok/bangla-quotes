import type { Theme } from '../data/themes'
import type { AspectRatio } from './QuoteCard'

interface LoadingCardProps {
  aspectRatio: AspectRatio
  theme: Theme
}

export function LoadingCard({ aspectRatio, theme }: LoadingCardProps) {
  const isStory = aspectRatio === '9:16'
  const aspectClasses = isStory
    ? 'aspect-[9/16] w-full max-w-[380px] flex flex-col justify-center p-7 md:p-9'
    : 'aspect-square w-full max-w-[500px] flex flex-col justify-center p-8 md:p-10'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="উক্তি তৈরি হচ্ছে"
      className={`relative overflow-hidden border rounded-3xl shadow-2xl ${aspectClasses} ${theme.bgGradient} ${theme.cardBg}`}
    >
      <div className={`animate-pulse flex flex-col items-center gap-3.5 w-full ${theme.textColor}`}>
        <div className="h-5 md:h-6 w-4/5 rounded-full bg-current opacity-15" />
        <div className="h-5 md:h-6 w-11/12 rounded-full bg-current opacity-15" />
        <div className="h-5 md:h-6 w-3/4 rounded-full bg-current opacity-15" />
        <div className="h-4 md:h-5 w-1/2 rounded-full bg-current opacity-10 mt-1" />
      </div>
      <span className="sr-only">উক্তি তৈরি হচ্ছে</span>
    </div>
  )
}

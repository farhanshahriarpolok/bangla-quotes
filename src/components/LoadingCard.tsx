import type { CardBackground } from '../data/backgrounds'
import type { AspectRatio } from './QuoteCard'

interface LoadingCardProps {
  aspectRatio: AspectRatio
  background: CardBackground
}

export function LoadingCard({ aspectRatio, background }: LoadingCardProps) {
  const isStory = aspectRatio === '9:16'
  const aspectClasses = isStory
    ? 'aspect-[9/16] w-full max-w-[380px] flex flex-col p-4 sm:p-5'
    : 'aspect-square w-full max-w-[500px] flex flex-col p-4 sm:p-5'
  const primaryBarClass = background.isDark ? 'bg-white/15' : 'bg-slate-200'
  const secondaryBarClass = background.isDark
    ? 'bg-white/10'
    : 'bg-slate-200/80'
  const innerRingClass = background.isDark
    ? 'ring-1 ring-inset ring-white/15'
    : 'ring-1 ring-inset ring-black/5'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="উক্তি তৈরি হচ্ছে"
      className={`relative overflow-hidden rounded-3xl shadow-2xl shadow-black/50 ${innerRingClass} ${aspectClasses} ${background.class}`}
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
        <div className="animate-pulse flex flex-col items-center gap-3.5 w-full">
          <div className={`h-5 md:h-6 w-4/5 rounded-full ${primaryBarClass}`} />
          <div className={`h-5 md:h-6 w-11/12 rounded-full ${primaryBarClass}`} />
          <div className={`h-5 md:h-6 w-3/4 rounded-full ${primaryBarClass}`} />
          <div
            className={`h-4 md:h-5 w-1/2 rounded-full ${secondaryBarClass} mt-1`}
          />
        </div>
      </div>
      <span className="sr-only">উক্তি তৈরি হচ্ছে</span>
    </div>
  )
}

import type { Theme } from '../data/themes'
import type { AspectRatio, CardThemeMode } from './QuoteCard'

interface LoadingCardProps {
  aspectRatio: AspectRatio
  theme: Theme
  themeMode?: CardThemeMode
}

export function LoadingCard({
  aspectRatio,
  theme,
  themeMode = 'dark',
}: LoadingCardProps) {
  const isStory = aspectRatio === '9:16'
  const isLight = themeMode === 'light'
  const aspectClasses = isStory
    ? 'aspect-[9/16] w-full max-w-[380px] flex flex-col justify-center p-7 md:p-9'
    : 'aspect-square w-full max-w-[500px] flex flex-col justify-center p-8 md:p-10'
  const surfaceClasses = isLight
    ? 'bg-[#FDFDFD] border-slate-200'
    : `${theme.bgGradient} ${theme.cardBg}`
  const primaryBarClass = isLight ? 'bg-slate-200' : 'bg-current opacity-15'
  const secondaryBarClass = isLight ? 'bg-slate-200/80' : 'bg-current opacity-10'

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="উক্তি তৈরি হচ্ছে"
      className={`relative overflow-hidden border rounded-3xl shadow-2xl ${aspectClasses} ${surfaceClasses}`}
    >
      <div
        className={`animate-pulse flex flex-col items-center gap-3.5 w-full ${isLight ? '' : theme.textColor}`}
      >
        <div className={`h-5 md:h-6 w-4/5 rounded-full ${primaryBarClass}`} />
        <div className={`h-5 md:h-6 w-11/12 rounded-full ${primaryBarClass}`} />
        <div className={`h-5 md:h-6 w-3/4 rounded-full ${primaryBarClass}`} />
        <div className={`h-4 md:h-5 w-1/2 rounded-full ${secondaryBarClass} mt-1`} />
      </div>
      <span className="sr-only">উক্তি তৈরি হচ্ছে</span>
    </div>
  )
}

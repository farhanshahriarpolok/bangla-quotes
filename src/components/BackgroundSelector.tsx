import { Check } from 'lucide-react'
import type { CardBackground } from '../data/backgrounds'

interface BackgroundSelectorProps {
  backgrounds: CardBackground[]
  selectedBgId: string
  onSelect: (bgId: string) => void
}

export function BackgroundSelector({
  backgrounds,
  selectedBgId,
  onSelect,
}: BackgroundSelectorProps) {
  const selectedBg =
    backgrounds.find((bg) => bg.id === selectedBgId) ?? backgrounds[0]

  return (
    <div
      role="group"
      aria-label="কার্ড ব্যাকগ্রাউন্ড নির্বাচন"
      className="w-full bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3"
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          কার্ড ব্যাকগ্রাউন্ড
        </span>
        {selectedBg && (
          <span
            aria-live="polite"
            className="text-xs font-medium text-slate-200"
          >
            {selectedBg.name}
          </span>
        )}
      </div>

      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-slate-950/90 to-transparent rounded-l-xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-slate-950/90 to-transparent rounded-r-xl"
        />
        <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide py-2.5 px-4">
          {backgrounds.map((bg) => {
            const isSelected = bg.id === selectedBg?.id
            return (
              <button
                key={bg.id}
                type="button"
                role="button"
                aria-label={`${bg.name} ব্যাকগ্রাউন্ড`}
                aria-pressed={isSelected}
                title={bg.name}
                data-bg-id={bg.id}
                onClick={() => onSelect(bg.id)}
                className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center transition-all duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${bg.class} ${
                  isSelected
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 scale-110'
                    : 'opacity-85 hover:opacity-100'
                }`}
              >
                {isSelected && (
                  <Check
                    className={`w-4 h-4 ${
                      bg.isDark ? 'text-white' : 'text-slate-900'
                    }`}
                    strokeWidth={3}
                    aria-hidden="true"
                  />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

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
      className="w-full max-w-xl bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-xs font-medium text-slate-400">
          কার্ড ব্যাকগ্রাউন্ড
        </span>
        {selectedBg && (
          <span
            aria-live="polite"
            className="text-xs font-semibold text-slate-200"
          >
            {selectedBg.name}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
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
              className={`w-9 h-9 rounded-full shrink-0 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${bg.class} ${
                isSelected
                  ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-950 scale-110'
                  : 'opacity-85 hover:opacity-100 hover:scale-105'
              }`}
            />
          )
        })}
      </div>
    </div>
  )
}

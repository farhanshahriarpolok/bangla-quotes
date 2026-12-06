import type { QuoteFontFamily, QuoteFontSize } from './QuoteCard'

interface CustomizerPanelProps {
  fontFamily: QuoteFontFamily
  setFontFamily: (val: QuoteFontFamily) => void
  fontSize: QuoteFontSize
  setFontSize: (val: QuoteFontSize) => void
}

const FONT_FAMILY_OPTIONS: {
  label: string
  value: QuoteFontFamily
  previewClass: string
}[] = [
  { label: 'Hind Siliguri', value: 'sans', previewClass: 'font-sans' },
  { label: 'Tiro Bangla', value: 'tiro', previewClass: 'font-tiro' },
  { label: 'Anek Bangla', value: 'anek', previewClass: 'font-anek' },
]

const FONT_SIZE_OPTIONS: {
  label: string
  value: QuoteFontSize
}[] = [
  { label: 'Small', value: 'sm' },
  { label: 'Medium', value: 'md' },
  { label: 'Large', value: 'lg' },
]

export function CustomizerPanel({
  fontFamily,
  setFontFamily,
  fontSize,
  setFontSize,
}: CustomizerPanelProps) {
  return (
    <section
      aria-label="Typography customization"
      className="w-full max-w-md bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2">
        <span
          id="font-family-label"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Font Family
        </span>
        <div
          role="group"
          aria-labelledby="font-family-label"
          className="grid grid-cols-3 gap-2"
        >
          {FONT_FAMILY_OPTIONS.map((option) => {
            const isActive = fontFamily === option.value
            return (
              <button
                key={option.value}
                type="button"
                data-font-family={option.value}
                aria-pressed={isActive}
                onClick={() => setFontFamily(option.value)}
                className={`min-h-[44px] px-2 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm leading-tight text-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${option.previewClass} ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm border-indigo-500/60'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span
          id="font-size-label"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          Font Size
        </span>
        <div
          role="group"
          aria-labelledby="font-size-label"
          className="grid grid-cols-3 gap-2"
        >
          {FONT_SIZE_OPTIONS.map((option) => {
            const isActive = fontSize === option.value
            return (
              <button
                key={option.value}
                type="button"
                data-font-size={option.value}
                aria-pressed={isActive}
                onClick={() => setFontSize(option.value)}
                className={`min-h-[44px] px-2 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm leading-tight text-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm border-indigo-500/60'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

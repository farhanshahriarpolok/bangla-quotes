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
      className="w-full bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-4 sm:p-5 shadow-xl flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2.5">
        <span
          id="font-family-label"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1"
        >
          Font Family
        </span>
        <div
          role="group"
          aria-labelledby="font-family-label"
          className="grid grid-cols-3 gap-2.5"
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
                className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm leading-tight text-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${option.previewClass} ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white border-indigo-400/40 shadow-md shadow-indigo-500/20'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10 hover:border-white/20'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        <span
          id="font-size-label"
          className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1"
        >
          Font Size
        </span>
        <div
          role="group"
          aria-labelledby="font-size-label"
          className="grid grid-cols-3 gap-2.5"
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
                className={`min-h-[44px] px-2.5 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm leading-tight text-center font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white border-indigo-400/40 shadow-md shadow-indigo-500/20'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:text-white hover:bg-white/10 hover:border-white/20'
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

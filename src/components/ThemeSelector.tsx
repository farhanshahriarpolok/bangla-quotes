import type { Theme } from '../data/themes'

interface ThemeSelectorProps {
  themes: Theme[]
  currentTheme: Theme
  onSelectTheme: (theme: Theme) => void
}

export function ThemeSelector({
  themes,
  currentTheme,
  onSelectTheme,
}: ThemeSelectorProps) {
  return (
    <div
      role="group"
      aria-label="Theme selector"
      className="max-w-full flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 bg-white/10 backdrop-blur-md px-3.5 sm:px-4 py-2.5 rounded-2xl sm:rounded-full border border-white/20"
    >
      {themes.map((theme) => {
        const isSelected = theme.id === currentTheme.id
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onSelectTheme(theme)}
            aria-label={`Select ${theme.name} theme`}
            aria-pressed={isSelected}
            title={theme.name}
            data-theme-id={theme.id}
            className={`relative flex items-center justify-center w-8 h-8 shrink-0 rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${theme.bgGradient} ${theme.cardBg} ${
              isSelected
                ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-950 scale-110'
                : 'opacity-80 hover:opacity-100 hover:scale-105'
            }`}
          >
            <span
              aria-hidden="true"
              className={`w-2 h-2 rounded-full bg-current opacity-85 ${theme.textColor}`}
            />
          </button>
        )
      })}
      <span
        aria-live="polite"
        className="text-xs font-medium text-slate-200 pl-1 pr-1.5 min-w-[4.75rem] whitespace-nowrap text-center select-none"
      >
        {currentTheme.name}
      </span>
    </div>
  )
}

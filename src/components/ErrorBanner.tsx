import { AlertCircle, RotateCcw, X } from 'lucide-react'

interface ErrorBannerProps {
  message: string
  onRetry?: () => void
  onDismiss: () => void
}

export function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="w-full rounded-3xl border border-amber-400/30 bg-white/5 backdrop-blur-lg px-4 sm:px-5 py-3.5 text-amber-100 shadow-xl shadow-black/30 flex items-start sm:items-center justify-between gap-3 transition-all duration-200"
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        <AlertCircle
          className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 sm:mt-0"
          aria-hidden="true"
        />
        <p className="text-sm leading-relaxed text-amber-50/95 break-words">
          {message}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-amber-300/30 bg-amber-400/15 hover:bg-amber-400/25 active:scale-[0.98] px-3.5 py-1.5 text-xs font-semibold text-amber-100 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>আবার চেষ্টা</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="বন্ধ করো"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-xl text-amber-200/80 hover:text-white hover:bg-white/10 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

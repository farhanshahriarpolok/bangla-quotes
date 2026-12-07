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
      className="w-full max-w-2xl mb-5 rounded-2xl border border-amber-500/30 bg-amber-950/40 backdrop-blur-md px-4 py-3 text-amber-100 shadow-lg flex items-start sm:items-center justify-between gap-3"
    >
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <AlertCircle
          className="w-5 h-5 text-amber-300 shrink-0 mt-0.5 sm:mt-0"
          aria-hidden="true"
        />
        <p className="text-sm leading-relaxed text-amber-50 break-words">
          {message}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[36px] inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 hover:bg-amber-400/25 px-3 py-1.5 text-xs font-semibold text-amber-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>আবার চেষ্টা</span>
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="বন্ধ করো"
          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-amber-200/80 hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

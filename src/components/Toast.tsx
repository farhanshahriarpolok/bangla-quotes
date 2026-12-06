import { useEffect } from 'react'
import { Check } from 'lucide-react'

interface ToastProps {
  message: string
  isVisible: boolean
  onClose: () => void
}

export function Toast({ message, isVisible, onClose }: ToastProps) {
  useEffect(() => {
    if (!isVisible) {
      return
    }

    const timer = window.setTimeout(() => {
      onClose()
    }, 3000)

    return () => {
      window.clearTimeout(timer)
    }
  }, [isVisible, message, onClose])

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-[calc(100vw-2rem)] bg-slate-800/90 text-white px-6 py-3 rounded-full backdrop-blur-md border border-white/10 shadow-2xl transition-all duration-300 ${
        isVisible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-4 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-2 whitespace-nowrap text-sm font-medium">
        <Check
          className="w-4 h-4 shrink-0 text-emerald-400"
          aria-hidden="true"
        />
        <span>{message}</span>
      </div>
    </div>
  )
}

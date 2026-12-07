import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Loader2, Wand2 } from 'lucide-react'
import { EMOTION_CHIPS } from '../data/emotions'
import type { Emotion } from '../types'

const BANGLA_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'] as const
const MAX_TEXTAREA_HEIGHT_PX = 160

function toBanglaDigits(value: number): string {
  return String(value).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)])
}

interface FeelingInputProps {
  onSubmit: (userText: string, emotionHint?: Emotion) => void
  isLoading: boolean
  characterLimit?: number
}

export function FeelingInput({
  onSubmit,
  isLoading,
  characterLimit = 500,
}: FeelingInputProps) {
  const [text, setText] = useState('')
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | undefined>(
    undefined,
  )
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const trimmedLength = text.trim().length
  const isOverWarnThreshold = text.length > 480
  const isSubmitDisabled =
    trimmedLength < 3 || text.length > characterLimit || isLoading

  const resizeTextarea = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT_PX)}px`
  }

  const handleTextChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setText(event.target.value)
    resizeTextarea(event.target)
  }

  const submitNow = () => {
    if (isSubmitDisabled) {
      return
    }
    onSubmit(text.trim(), selectedEmotion)
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitNow()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      submitNow()
    }
  }

  const handleClear = () => {
    setText('')
    setSelectedEmotion(undefined)
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.focus()
    }
  }

  const handleEmotionToggle = (emotionId: Emotion) => {
    setSelectedEmotion((prev) => (prev === emotionId ? undefined : emotionId))
  }

  return (
    <form
      onSubmit={handleFormSubmit}
      className="w-full bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-black/40 space-y-5 transition-all duration-300 focus-within:ring-2 focus-within:ring-blue-500/50 focus-within:border-blue-400/30"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 pb-4">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder="আজ মনের ভেতর কী চলছে, লিখে ফেলো…"
          aria-label="তোমার মনের কথা লেখো"
          className="bg-transparent border-0 outline-none focus:outline-none focus:ring-0 w-full resize-none overflow-y-auto text-base sm:text-lg leading-relaxed tracking-wide text-slate-100 placeholder:text-slate-400/80"
        />

        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading || (text.length === 0 && !selectedEmotion)}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-rose-500/20 border border-white/15 hover:border-rose-400/40 text-slate-200 hover:text-rose-200 text-xs sm:text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            মুছো
          </button>
          <span
            data-testid="char-counter"
            className={`text-sm font-medium tabular-nums transition-colors ${
              isOverWarnThreshold ? 'text-rose-400' : 'text-slate-400'
            }`}
          >
            {toBanglaDigits(text.length)}/{toBanglaDigits(characterLimit)}
          </span>
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-medium text-slate-400">
          চাইলে একটা ভাব বেছে নাও
        </p>
        <div
          role="group"
          aria-label="চাইলে একটা ভাব বেছে নাও"
          className="flex flex-wrap gap-2.5"
        >
          {EMOTION_CHIPS.map((chip) => {
            const isSelected = selectedEmotion === chip.id
            return (
              <button
                key={chip.id}
                type="button"
                role="button"
                aria-pressed={isSelected}
                data-emotion-chip={chip.id}
                onClick={() => handleEmotionToggle(chip.id)}
                className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  isSelected
                    ? 'bg-blue-500/20 border border-blue-500/50 text-blue-200 shadow-sm shadow-blue-500/20'
                    : 'bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <span aria-hidden="true">{chip.emoji}</span>
                <span>{chip.labelBn}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          aria-label="কথাটা সুন্দর করে বলো"
          disabled={isSubmitDisabled}
          className={`w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 px-7 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 ${
            !isSubmitDisabled ? 'animate-cta-glow' : ''
          }`}
        >
          {isLoading ? (
            <Loader2 className="w-5 h-5 shrink-0 animate-spin" aria-hidden="true" />
          ) : (
            <Wand2 className="w-5 h-5 shrink-0" aria-hidden="true" />
          )}
          <span>কথাটা সুন্দর করে বলো</span>
        </button>
      </div>
    </form>
  )
}

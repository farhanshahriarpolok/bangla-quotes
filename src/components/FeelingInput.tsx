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
      className="w-full max-w-2xl mb-6 bg-slate-900/50 backdrop-blur-md border border-slate-800/80 rounded-3xl p-4 sm:p-6 shadow-2xl"
    >
      <div className="flex flex-col gap-2">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          rows={3}
          placeholder="আজ মনের ভেতর কী চলছে, লিখে ফেলো…"
          aria-label="তোমার মনের কথা লেখো"
          className="w-full resize-none overflow-y-auto rounded-2xl bg-slate-950/60 border border-slate-800/90 px-4 py-3 text-base text-slate-100 placeholder:text-slate-400 leading-relaxed focus:outline-none focus:border-indigo-500/70 focus-visible:ring-2 focus-visible:ring-indigo-400/70 transition-colors"
        />

        <div className="flex items-center justify-end gap-3 text-xs">
          <button
            type="button"
            onClick={handleClear}
            disabled={isLoading || (text.length === 0 && !selectedEmotion)}
            className="px-2.5 py-1 rounded-full text-slate-400 hover:text-slate-100 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            মুছো
          </button>
          <span
            data-testid="char-counter"
            className={`font-medium tabular-nums ${
              isOverWarnThreshold ? 'text-rose-400' : 'text-slate-400'
            }`}
          >
            {toBanglaDigits(text.length)}/{toBanglaDigits(characterLimit)}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <p className="text-xs font-medium text-slate-400 mb-2">
          চাইলে একটা ভাব বেছে নাও
        </p>
        <div
          role="group"
          aria-label="চাইলে একটা ভাব বেছে নাও"
          className="flex flex-wrap gap-2"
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
                className={`min-h-[36px] inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs sm:text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  isSelected
                    ? 'bg-indigo-600/90 border-indigo-400/70 text-white shadow-sm shadow-indigo-950/60'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <span aria-hidden="true">{chip.emoji}</span>
                <span>{chip.labelBn}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          aria-label="কথাটা সুন্দর করে বলো"
          disabled={isSubmitDisabled}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-950/60 transition-all duration-200 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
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

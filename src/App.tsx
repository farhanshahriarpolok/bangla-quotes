import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  HeartHandshake,
  History,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { toPng } from 'html-to-image'
import type { Quote } from './data/quotes'
import { QUOTE_THEMES, type Theme } from './data/themes'
import { EMOTION_CHIPS, type EmotionChip } from './data/emotions'
import {
  QuoteCard,
  type AspectRatio,
  type QuoteFontFamily,
  type QuoteFontSize,
} from './components/QuoteCard'
import { ThemeSelector } from './components/ThemeSelector'
import { CustomizerPanel } from './components/CustomizerPanel'
import { Toast } from './components/Toast'
import { FeelingInput } from './components/FeelingInput'
import { LoadingCard } from './components/LoadingCard'
import { ErrorBanner } from './components/ErrorBanner'
import { generateQuote } from './lib/api'
import { pickRandomFallback } from './lib/fallbackQuotes'
import type { Emotion, QuoteHistoryItem } from './types'

type AppStatus = 'idle' | 'loading' | 'success' | 'fallback' | 'blocked' | 'error'

interface ActiveGeneratedQuote {
  id: string
  text: string
  emotion: Emotion
  suggestedTheme: string
}

const HISTORY_STORAGE_KEY = 'bangla-quotes-history-v1'
const FIRST_GEN_STORAGE_KEY = 'bangla-quotes-first-gen-v1'
const MAX_HISTORY_ITEMS = 10
const DEFAULT_BLOCKED_MESSAGE =
  'এই মুহূর্তে এটা নিয়ে কিছু লিখতে পারছি না। প্রয়োজনে কাছের কারো সাথে কথা বলো।'

const EMOTION_CHIP_MAP: Record<Emotion, EmotionChip> = EMOTION_CHIPS.reduce(
  (acc, chip) => {
    acc[chip.id] = chip
    return acc
  },
  {} as Record<Emotion, EmotionChip>,
)

const VALID_EMOTIONS = new Set<string>(EMOTION_CHIPS.map((chip) => chip.id))

function parseStoredHistory(raw: string | null): QuoteHistoryItem[] {
  if (!raw) {
    return []
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    const items: QuoteHistoryItem[] = []
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as QuoteHistoryItem).text === 'string' &&
        typeof (entry as QuoteHistoryItem).emotion === 'string' &&
        VALID_EMOTIONS.has((entry as QuoteHistoryItem).emotion) &&
        typeof (entry as QuoteHistoryItem).ts === 'number'
      ) {
        const candidate = entry as QuoteHistoryItem
        items.push({
          text: candidate.text,
          emotion: candidate.emotion,
          suggestedTheme:
            typeof candidate.suggestedTheme === 'string'
              ? candidate.suggestedTheme
              : undefined,
          ts: candidate.ts,
        })
      }
      if (items.length >= MAX_HISTORY_ITEMS) {
        break
      }
    }
    return items
  } catch {
    return []
  }
}

function getErrorMessageForReason(reason: string): string {
  switch (reason) {
    case 'INVALID_INPUT':
      return 'অন্তত ৩ অক্ষর লেখো'
    case 'RATE_LIMITED':
      return 'একটু দেরি করো, এখন অনেক বেশি চেষ্টা হচ্ছে'
    case 'CONFIG_MISSING':
      return 'সার্ভারে সমস্যা হচ্ছে, একটু পরে চেষ্টা করো'
    case 'GENERATION_FAILED':
      return 'উক্তি বানাতে সমস্যা হলো, আবার চেষ্টা করো'
    case 'NETWORK':
    case 'DEV_API_ERROR':
      return 'ইন্টারনেটে সমস্যা হচ্ছে'
    default:
      return 'উক্তি বানাতে সমস্যা হলো, আবার চেষ্টা করো'
  }
}

function App() {
  const cardRef = useRef<HTMLDivElement>(null)
  const activeRequestRef = useRef<AbortController | null>(null)
  const requestSeqRef = useRef(0)

  const [currentTheme, setCurrentTheme] = useState<Theme>(QUOTE_THEMES[0])
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1')
  const [fontFamily, setFontFamily] = useState<QuoteFontFamily>('tiro')
  const [fontSize, setFontSize] = useState<QuoteFontSize>('md')
  const [exportThemeMode, setExportThemeMode] = useState<'dark' | 'light'>('dark')
  const [isExporting, setIsExporting] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [isToastVisible, setIsToastVisible] = useState(false)

  const [userText, setUserText] = useState('')
  const [selectedEmotion, setSelectedEmotion] = useState<Emotion | undefined>(
    undefined,
  )
  const [generatedQuote, setGeneratedQuote] =
    useState<ActiveGeneratedQuote | null>(null)
  const [status, setStatus] = useState<AppStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [blockedMessage, setBlockedMessage] = useState<string>(
    DEFAULT_BLOCKED_MESSAGE,
  )
  const [fallbackQuote, setFallbackQuote] = useState<Quote | null>(null)
  const [welcomeQuote, setWelcomeQuote] = useState<Quote>(() =>
    pickRandomFallback(),
  )
  const [lastSubmittedText, setLastSubmittedText] = useState('')
  const [lastSubmittedEmotion, setLastSubmittedEmotion] = useState<
    Emotion | undefined
  >(undefined)
  const [history, setHistory] = useState<QuoteHistoryItem[]>(() => {
    try {
      return parseStoredHistory(localStorage.getItem(HISTORY_STORAGE_KEY))
    } catch {
      return []
    }
  })
  const [hasCompletedFirstGen, setHasCompletedFirstGen] = useState<boolean>(
    () => {
      try {
        return localStorage.getItem(FIRST_GEN_STORAGE_KEY) === '1'
      } catch {
        return false
      }
    },
  )
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
    }
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setIsToastVisible(true)
  }

  const handleCloseToast = useCallback(() => {
    setIsToastVisible(false)
  }, [])

  const runGeneration = useCallback(
    async (text: string, emotionHint?: Emotion, previousQuoteText?: string) => {
      activeRequestRef.current?.abort()
      const controller = new AbortController()
      activeRequestRef.current = controller
      const reqId = ++requestSeqRef.current

      setUserText(text)
      setSelectedEmotion(emotionHint)
      setLastSubmittedText(text)
      setLastSubmittedEmotion(emotionHint)
      setStatus('loading')
      setErrorMessage(null)

      let result = await generateQuote({
        userText: text,
        emotionHint,
        signal: controller.signal,
      })

      if (reqId !== requestSeqRef.current) {
        return
      }

      if (
        previousQuoteText !== undefined &&
        result.kind === 'ok' &&
        result.quote.trim() === previousQuoteText.trim()
      ) {
        const retryResult = await generateQuote({
          userText: text,
          emotionHint,
          signal: controller.signal,
        })

        if (reqId !== requestSeqRef.current) {
          return
        }

        if (retryResult.kind === 'ok') {
          result = retryResult
        }
      }

      if (result.kind === 'ok') {
        const nextQuote: ActiveGeneratedQuote = {
          id: `gen-${Date.now()}-${reqId}`,
          text: result.quote,
          emotion: result.emotion,
          suggestedTheme: result.suggestedTheme,
        }
        setGeneratedQuote(nextQuote)
        setStatus('success')
        setErrorMessage(null)
        setHasCompletedFirstGen(true)
        try {
          localStorage.setItem(FIRST_GEN_STORAGE_KEY, '1')
        } catch {
          // Ignore localStorage quota or private-mode errors
        }

        const matchedTheme = QUOTE_THEMES.find(
          (t) => t.id === result.suggestedTheme,
        )
        if (matchedTheme) {
          setCurrentTheme(matchedTheme)
        }

        const newItem: QuoteHistoryItem = {
          text: result.quote,
          emotion: result.emotion,
          suggestedTheme: result.suggestedTheme,
          ts: Date.now(),
        }
        setHistory((prev) => {
          const next = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS)
          try {
            localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next))
          } catch {
            // Ignore localStorage quota or private-mode errors
          }
          return next
        })
        return
      }

      if (result.kind === 'blocked') {
        const safeMessage = result.message.trim() || DEFAULT_BLOCKED_MESSAGE
        setBlockedMessage(safeMessage)
        setErrorMessage(safeMessage)
        setStatus('blocked')
        return
      }

      if (result.kind === 'fallback') {
        setFallbackQuote((prev) =>
          pickRandomFallback(prev?.id ?? welcomeQuote.id),
        )
        setErrorMessage(getErrorMessageForReason(result.reason))
        setStatus('fallback')
        return
      }

      setErrorMessage(getErrorMessageForReason(result.reason))
      setStatus('error')
    },
    [welcomeQuote.id],
  )

  const handleSubmit = useCallback(
    (text: string, emotionHint?: Emotion) => {
      void runGeneration(text, emotionHint)
    },
    [runGeneration],
  )

  const handleRegenerate = useCallback(() => {
    const textToSend =
      lastSubmittedText || userText || generatedQuote?.text || ''
    const emotionToSend =
      lastSubmittedEmotion ?? selectedEmotion ?? generatedQuote?.emotion
    if (textToSend.trim().length < 3) {
      return
    }
    void runGeneration(textToSend, emotionToSend, generatedQuote?.text)
  }, [
    generatedQuote?.emotion,
    generatedQuote?.text,
    lastSubmittedEmotion,
    lastSubmittedText,
    runGeneration,
    selectedEmotion,
    userText,
  ])

  const handleRetry = useCallback(() => {
    const textToSend =
      lastSubmittedText || userText || generatedQuote?.text || ''
    const emotionToSend =
      lastSubmittedEmotion ?? selectedEmotion ?? generatedQuote?.emotion
    if (textToSend.trim().length < 3) {
      return
    }
    void runGeneration(textToSend, emotionToSend)
  }, [
    generatedQuote?.emotion,
    generatedQuote?.text,
    lastSubmittedEmotion,
    lastSubmittedText,
    runGeneration,
    selectedEmotion,
    userText,
  ])

  const handleNextClassicQuote = () => {
    setWelcomeQuote((prev) => pickRandomFallback(prev.id))
    setStatus('idle')
    setErrorMessage(null)
  }

  const handleSelectHistoryItem = (item: QuoteHistoryItem) => {
    setGeneratedQuote({
      id: `hist-${item.ts}-${Date.now()}`,
      text: item.text,
      emotion: item.emotion,
      suggestedTheme: item.suggestedTheme ?? currentTheme.id,
    })
    setStatus('success')
    setErrorMessage(null)

    if (item.suggestedTheme) {
      const matchedTheme = QUOTE_THEMES.find(
        (theme) => theme.id === item.suggestedTheme,
      )
      if (matchedTheme) {
        setCurrentTheme(matchedTheme)
      }
    }
  }

  const handleCopyText = async () => {
    if (status === 'blocked' || status === 'loading') {
      return
    }

    let formattedQuote = ''
    if (status === 'success' && generatedQuote) {
      formattedQuote = generatedQuote.text
    } else if (status === 'fallback' && fallbackQuote) {
      formattedQuote = `"${fallbackQuote.text}" — ${fallbackQuote.author}`
    } else if (status === 'error' && generatedQuote) {
      formattedQuote = generatedQuote.text
    } else {
      formattedQuote = `"${welcomeQuote.text}" — ${welcomeQuote.author}`
    }

    try {
      await navigator.clipboard.writeText(formattedQuote)
      showToast('কপি হয়েছে')
    } catch (error) {
      console.error('Failed to copy quote text:', error)
      showToast('কপি করা যায়নি')
    }
  }

  const handleDownload = async () => {
    if (!cardRef.current || isExporting || status === 'loading' || status === 'blocked') {
      return
    }
    setIsExporting(true)
    try {
      await document.fonts.ready
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor:
          exportThemeMode === 'light'
            ? '#FDFDFD'
            : currentTheme.id === 'dark-glass'
              ? '#020617'
              : undefined,
      })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = 'bangla-quote.png'
      link.click()
      showToast('ছবি সেভ হয়েছে')
    } catch (error) {
      console.error('Failed to export quote card image:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const isLoading = status === 'loading'
  const showBanner =
    errorMessage !== null &&
    (status === 'error' || status === 'fallback' || status === 'blocked')
  const showWelcomeHint =
    status === 'idle' && history.length === 0 && !hasCompletedFirstGen

  return (
    <main className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 pb-20 bg-slate-950 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[36rem] rounded-full bg-indigo-600/15 blur-3xl"
      />
      <div className="relative z-10 w-full flex flex-col items-center">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 mb-6 sm:mb-8 text-center">
          Bangla Quote Generator
        </h1>

        <FeelingInput onSubmit={handleSubmit} isLoading={isLoading} />

        {showBanner && (
          <ErrorBanner
            message={errorMessage}
            onRetry={status === 'blocked' ? undefined : handleRetry}
            onDismiss={() => setErrorMessage(null)}
          />
        )}

        <div className="w-full flex flex-col items-center">
          {status === 'loading' ? (
            <LoadingCard
              aspectRatio={aspectRatio}
              theme={currentTheme}
              themeMode={exportThemeMode}
            />
          ) : status === 'success' && generatedQuote ? (
            <QuoteCard
              key={generatedQuote.id}
              ref={cardRef}
              quote={{ text: generatedQuote.text }}
              theme={currentTheme}
              aspectRatio={aspectRatio}
              fontFamily={fontFamily}
              fontSize={fontSize}
              themeMode={exportThemeMode}
            />
          ) : status === 'fallback' && fallbackQuote ? (
            <>
              <p className="mb-3 text-xs sm:text-sm font-medium text-slate-400 text-center">
                এখন একটা ক্লাসিক উক্তি দেখাচ্ছি
              </p>
              <QuoteCard
                key={fallbackQuote.id}
                ref={cardRef}
                quote={fallbackQuote}
                theme={currentTheme}
                aspectRatio={aspectRatio}
                fontFamily={fontFamily}
                fontSize={fontSize}
                themeMode={exportThemeMode}
              />
            </>
          ) : status === 'blocked' ? (
            <div
              role="status"
              className="w-full max-w-[500px] rounded-3xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-md p-8 md:p-10 shadow-2xl flex flex-col items-center justify-center text-center gap-4"
            >
              <div className="w-12 h-12 rounded-full bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <HeartHandshake className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="font-tiro text-lg md:text-xl leading-relaxed text-slate-100">
                {blockedMessage}
              </p>
            </div>
          ) : status === 'error' && generatedQuote ? (
            <QuoteCard
              key={generatedQuote.id}
              ref={cardRef}
              quote={{ text: generatedQuote.text }}
              theme={currentTheme}
              aspectRatio={aspectRatio}
              fontFamily={fontFamily}
              fontSize={fontSize}
              themeMode={exportThemeMode}
            />
          ) : (
            <>
              <QuoteCard
                key={welcomeQuote.id}
                ref={cardRef}
                quote={welcomeQuote}
                theme={currentTheme}
                aspectRatio={aspectRatio}
                fontFamily={fontFamily}
                fontSize={fontSize}
                themeMode={exportThemeMode}
              />
              {showWelcomeHint && (
                <p
                  data-testid="welcome-hint"
                  className="mt-3 text-xs sm:text-sm text-slate-400 text-center"
                >
                  নিজের কথায় একটা উক্তি বানাতে উপরে লেখো
                </p>
              )}
            </>
          )}
        </div>

        {status !== 'blocked' && (
          <div className="mt-6 w-full max-w-xl flex flex-wrap items-center justify-center gap-3">
            {status === 'success' ? (
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isLoading}
                className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-950/60 transition-all duration-200 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <RefreshCw className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>আরেকটা</span>
              </button>
            ) : status === 'fallback' ? (
              <button
                type="button"
                onClick={handleRetry}
                disabled={isLoading}
                className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-950/60 transition-all duration-200 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <RefreshCw className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>আবার AI দিয়ে চেষ্টা</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextClassicQuote}
                disabled={isLoading}
                className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-950/60 transition-all duration-200 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>নতুন উক্তি</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyText}
              disabled={isLoading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-slate-100 shadow-lg shadow-slate-950/50 transition-all duration-200 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Copy Text</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={isExporting || isLoading}
              className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-slate-950 shadow-lg shadow-emerald-950/60 transition-all duration-200 hover:from-emerald-400 hover:to-teal-400 hover:shadow-emerald-500/25 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
            >
              <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>{isExporting ? 'Exporting...' : 'Download Image'}</span>
            </button>

            <div
              role="group"
              aria-label="Card theme mode"
              className="min-h-[44px] inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md pl-3.5 pr-1.5 py-1 rounded-full border border-white/20"
            >
              <span className="text-xs font-medium text-slate-300 select-none">
                Card:
              </span>
              <button
                type="button"
                data-card-theme-mode="dark"
                aria-pressed={exportThemeMode === 'dark'}
                onClick={() => setExportThemeMode('dark')}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  exportThemeMode === 'dark'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                Dark
              </button>
              <button
                type="button"
                data-card-theme-mode="light"
                aria-pressed={exportThemeMode === 'light'}
                onClick={() => setExportThemeMode('light')}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  exportThemeMode === 'light'
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                Light
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 w-full flex flex-col items-center gap-4">
          <div
            role="group"
            aria-label="Aspect ratio selector"
            className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md p-1.5 rounded-full border border-white/20"
          >
            <button
              type="button"
              data-aspect-ratio="1:1"
              aria-pressed={aspectRatio === '1:1'}
              onClick={() => setAspectRatio('1:1')}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                aspectRatio === '1:1'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              Post (1:1)
            </button>
            <button
              type="button"
              data-aspect-ratio="9:16"
              aria-pressed={aspectRatio === '9:16'}
              onClick={() => setAspectRatio('9:16')}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                aspectRatio === '9:16'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              Story (9:16)
            </button>
          </div>

          <ThemeSelector
            themes={QUOTE_THEMES}
            currentTheme={currentTheme}
            onSelectTheme={setCurrentTheme}
          />

          <CustomizerPanel
            fontFamily={fontFamily}
            setFontFamily={setFontFamily}
            fontSize={fontSize}
            setFontSize={setFontSize}
          />
        </div>

        <section
          aria-label="সাম্প্রতিক তৈরি উক্তি"
          className="mt-6 w-full max-w-2xl bg-slate-900/50 backdrop-blur-md border border-slate-800/80 rounded-2xl overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setIsHistoryOpen((prev) => !prev)}
            aria-expanded={isHistoryOpen}
            className="w-full min-h-[48px] px-4 sm:px-5 py-3 flex items-center justify-between gap-3 text-left text-sm font-semibold text-slate-200 hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          >
            <span className="inline-flex items-center gap-2">
              <History className="w-4 h-4 text-indigo-400 shrink-0" aria-hidden="true" />
              <span>সাম্প্রতিক উক্তি</span>
              <span className="inline-flex items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2 py-0.5 text-xs font-medium text-indigo-200">
                {history.length}
              </span>
            </span>
            {isHistoryOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            )}
          </button>

          {isHistoryOpen && (
            <div className="border-t border-slate-800/80 p-3 sm:p-4">
              {history.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-400 text-center py-3">
                  এখনো কোনো উক্তি তৈরি হয়নি। উপরে তোমার মনের কথা লিখে শুরু করো।
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {history.map((item) => {
                    const chip = EMOTION_CHIP_MAP[item.emotion]
                    return (
                      <li key={`${item.ts}-${item.text.slice(0, 16)}`}>
                        <button
                          type="button"
                          onClick={() => handleSelectHistoryItem(item)}
                          className="w-full text-left rounded-xl border border-slate-800/80 bg-slate-950/50 hover:bg-slate-800/60 hover:border-indigo-500/40 px-3.5 py-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                              <span aria-hidden="true">{chip.emoji}</span>
                              <span>{chip.labelBn}</span>
                            </span>
                          </div>
                          <p className="font-tiro text-sm sm:text-base text-slate-100 leading-relaxed line-clamp-2">
                            {item.text}
                          </p>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>

      <Toast
        message={toastMessage}
        isVisible={isToastVisible}
        onClose={handleCloseToast}
      />
    </main>
  )
}

export default App

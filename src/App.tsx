import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  HeartHandshake,
  History,
  RefreshCw,
  Share,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { toPng } from 'html-to-image'
import type { Quote } from './data/quotes'
import { CARD_BACKGROUNDS } from './data/backgrounds'
import { EMOTION_CHIPS, type EmotionChip } from './data/emotions'
import {
  QuoteCard,
  type AspectRatio,
  type QuoteFontFamily,
  type QuoteFontSize,
} from './components/QuoteCard'
import { BackgroundSelector } from './components/BackgroundSelector'
import { CustomizerPanel } from './components/CustomizerPanel'
import { Toast } from './components/Toast'
import { FeelingInput } from './components/FeelingInput'
import { LoadingCard } from './components/LoadingCard'
import { ErrorBanner } from './components/ErrorBanner'
import { generateQuote } from './lib/api'
import { pickRandomFallback } from './lib/fallbackQuotes'
import type { Emotion, QuoteHistoryItem, SavedQuoteItem } from './types'

type AppStatus = 'idle' | 'loading' | 'success' | 'fallback' | 'blocked' | 'error'

interface ActiveGeneratedQuote {
  id: string
  text: string
  author?: string
  emotion?: Emotion
  suggestedTheme: string
}

const HISTORY_STORAGE_KEY = 'bangla-quotes-history-v1'
const SAVED_STORAGE_KEY = 'bangla-quotes-saved-v1'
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

function parseStoredSavedQuotes(raw: string | null): SavedQuoteItem[] {
  if (!raw) {
    return []
  }
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    const items: SavedQuoteItem[] = []
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === 'object' &&
        typeof (entry as SavedQuoteItem).id === 'string' &&
        typeof (entry as SavedQuoteItem).text === 'string' &&
        (entry as SavedQuoteItem).text.trim().length > 0 &&
        typeof (entry as SavedQuoteItem).ts === 'number'
      ) {
        const candidate = entry as SavedQuoteItem
        const validEmotion =
          typeof candidate.emotion === 'string' &&
          VALID_EMOTIONS.has(candidate.emotion)
            ? candidate.emotion
            : undefined
        items.push({
          id: candidate.id,
          text: candidate.text,
          author:
            typeof candidate.author === 'string' &&
            candidate.author.trim().length > 0
              ? candidate.author
              : undefined,
          emotion: validEmotion,
          suggestedTheme:
            typeof candidate.suggestedTheme === 'string'
              ? candidate.suggestedTheme
              : undefined,
          ts: candidate.ts,
        })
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
      return 'একটু পর আবার চেষ্টা করুন — ক্লাসিক কোট দেখানো হচ্ছে'
    case 'OFFLINE':
    case 'NETWORK':
      return 'ইন্টারনেট সংযোগ নেই — ক্লাসিক কোট দেখানো হচ্ছে'
    case 'CONFIG_MISSING':
    case 'SERVER_ERROR':
    case 'DEV_API_ERROR':
    case 'GENERATION_FAILED':
    case 'TIMEOUT':
    default:
      return 'AI সার্ভিসে সাময়িক সমস্যা — ক্লাসিক কোট দেখানো হচ্ছে'
  }
}

function App() {
  const cardRef = useRef<HTMLDivElement>(null)
  const activeRequestRef = useRef<AbortController | null>(null)
  const requestSeqRef = useRef(0)

  const [selectedBgId, setSelectedBgId] = useState<string>('dark-glass')
  const selectedBackground =
    CARD_BACKGROUNDS.find((b) => b.id === selectedBgId) ?? CARD_BACKGROUNDS[0]
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1')
  const [fontFamily, setFontFamily] = useState<QuoteFontFamily>('tiro')
  const [fontSize, setFontSize] = useState<QuoteFontSize>('md')
  const [isExporting, setIsExporting] = useState(false)
  const [isSharing, setIsSharing] = useState(false)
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
  const [savedQuotes, setSavedQuotes] = useState<SavedQuoteItem[]>(() => {
    try {
      return parseStoredSavedQuotes(localStorage.getItem(SAVED_STORAGE_KEY))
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
  const [isSavedOpen, setIsSavedOpen] = useState(false)

  useEffect(() => {
    return () => {
      activeRequestRef.current?.abort()
    }
  }, [])

  const persistHistory = (items: QuoteHistoryItem[]) => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore localStorage quota or private-mode errors
    }
  }

  const persistSavedQuotes = (items: SavedQuoteItem[]) => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore localStorage quota or private-mode errors
    }
  }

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

        if (CARD_BACKGROUNDS.some((b) => b.id === result.suggestedTheme)) {
          setSelectedBgId(result.suggestedTheme)
        }

        const newItem: QuoteHistoryItem = {
          text: result.quote,
          emotion: result.emotion,
          suggestedTheme: result.suggestedTheme,
          ts: Date.now(),
        }
        setHistory((prev) => {
          const next = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS)
          persistHistory(next)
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
      suggestedTheme: item.suggestedTheme ?? selectedBackground.id,
    })
    setStatus('success')
    setErrorMessage(null)

    if (
      item.suggestedTheme &&
      CARD_BACKGROUNDS.some((b) => b.id === item.suggestedTheme)
    ) {
      setSelectedBgId(item.suggestedTheme)
    }
  }

  const handleDeleteHistoryItem = (indexToRemove: number) => {
    setHistory((prev) => {
      const next = prev.filter((_, idx) => idx !== indexToRemove)
      persistHistory(next)
      return next
    })
  }

  const handleSelectSavedItem = (item: SavedQuoteItem) => {
    setGeneratedQuote({
      id: `saved-view-${item.id}-${Date.now()}`,
      text: item.text,
      author: item.author,
      emotion: item.emotion,
      suggestedTheme: item.suggestedTheme ?? selectedBackground.id,
    })
    setStatus('success')
    setErrorMessage(null)

    if (
      item.suggestedTheme &&
      CARD_BACKGROUNDS.some((b) => b.id === item.suggestedTheme)
    ) {
      setSelectedBgId(item.suggestedTheme)
    }
  }

  const handleDeleteSavedItem = (idToRemove: string) => {
    setSavedQuotes((prev) => {
      const next = prev.filter((item) => item.id !== idToRemove)
      persistSavedQuotes(next)
      return next
    })
    showToast('সংরক্ষণ সরানো হয়েছে')
  }

  // Resolve the currently visible quote metadata
  let activeQuoteText = welcomeQuote.text
  let activeQuoteAuthor: string | undefined = welcomeQuote.author
  let activeEmotion: Emotion | undefined = undefined

  if (status === 'success' && generatedQuote) {
    activeQuoteText = generatedQuote.text
    activeQuoteAuthor = generatedQuote.author
    activeEmotion = generatedQuote.emotion
  } else if (status === 'fallback' && fallbackQuote) {
    activeQuoteText = fallbackQuote.text
    activeQuoteAuthor = fallbackQuote.author
    activeEmotion = undefined
  } else if (status === 'error' && generatedQuote) {
    activeQuoteText = generatedQuote.text
    activeQuoteAuthor = generatedQuote.author
    activeEmotion = generatedQuote.emotion
  }

  const hasQuote = activeQuoteText.trim().length > 0
  const savedTextSet = new Set(savedQuotes.map((item) => item.text.trim()))
  const isCurrentQuoteSaved =
    status !== 'loading' &&
    status !== 'blocked' &&
    hasQuote &&
    savedTextSet.has(activeQuoteText.trim())

  const handleToggleSave = () => {
    if (
      status === 'loading' ||
      status === 'blocked' ||
      activeQuoteText.trim().length === 0
    ) {
      return
    }

    const normalizedActive = activeQuoteText.trim()
    if (isCurrentQuoteSaved) {
      setSavedQuotes((prev) => {
        const next = prev.filter((item) => item.text.trim() !== normalizedActive)
        persistSavedQuotes(next)
        return next
      })
      showToast('সংরক্ষণ সরানো হয়েছে')
      return
    }

    const newSaved: SavedQuoteItem = {
      id: `saved-${Date.now()}`,
      text: activeQuoteText,
      author: activeQuoteAuthor,
      emotion: activeEmotion,
      suggestedTheme: selectedBgId,
      ts: Date.now(),
    }
    setSavedQuotes((prev) => {
      const next = [newSaved, ...prev]
      persistSavedQuotes(next)
      return next
    })
    showToast('সংরক্ষণ হয়েছে')
  }

  const handleCopyText = async () => {
    if (status === 'blocked' || status === 'loading' || !hasQuote) {
      return
    }

    const formattedQuote = activeQuoteAuthor
      ? `"${activeQuoteText}" — ${activeQuoteAuthor}`
      : activeQuoteText

    try {
      await navigator.clipboard.writeText(formattedQuote)
      showToast('কপি হয়েছে')
    } catch (error) {
      console.error('Failed to copy quote text:', error)
      showToast('কপি করা যায়নি')
    }
  }

  const handleShare = async () => {
    if (status === 'blocked' || status === 'loading' || !hasQuote || isSharing) {
      return
    }

    const shareText = activeQuoteAuthor
      ? `"${activeQuoteText}" — ${activeQuoteAuthor}`
      : activeQuoteText

    setIsSharing(true)
    try {
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ text: shareText, title: 'Bangla Quotes' })
          return
        } catch (error) {
          if (error instanceof DOMException && error.name === 'AbortError') {
            return
          }
          // Fall through to clipboard copy on non-abort errors
        }
      }

      try {
        await navigator.clipboard.writeText(shareText)
        showToast('লিংক কপি হয়েছে')
      } catch (error) {
        console.error('Failed to copy share text:', error)
        showToast('কপি করা যায়নি')
      }
    } finally {
      setIsSharing(false)
    }
  }

  const handleDownload = async () => {
    if (
      !cardRef.current ||
      isExporting ||
      status === 'loading' ||
      status === 'blocked' ||
      !hasQuote
    ) {
      return
    }
    setIsExporting(true)
    try {
      await document.fonts.ready
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor:
          selectedBackground.exportBg ||
          (selectedBackground.isDark ? '#0f172a' : '#FDFDFD'),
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

  const secondaryGlassButtonClass =
    'bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 active:scale-[0.98] rounded-xl px-2.5 sm:px-3 py-2.5 min-h-[44px] text-xs sm:text-[13px] font-medium text-slate-100 transition-all duration-200 inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950'

  return (
    <main className="relative overflow-x-hidden min-h-screen bg-slate-950 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[28rem] w-[44rem] rounded-full bg-purple-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 -translate-x-1/2 h-80 w-[34rem] rounded-full bg-blue-600/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-48 left-2/3 -translate-x-1/2 h-72 w-[30rem] rounded-full bg-indigo-500/10 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-8 sm:py-12 pb-20 space-y-8">
        <header className="text-center space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-b from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            Bangla Quote Generator
          </h1>
          <p className="text-sm sm:text-base text-slate-400">
            মনের অগোছালো কথাগুলোকে সুন্দর করে সাজাও
          </p>
        </header>

        <FeelingInput onSubmit={handleSubmit} isLoading={isLoading} />

        {showBanner && (
          <ErrorBanner
            message={errorMessage}
            onRetry={status === 'blocked' ? undefined : handleRetry}
            onDismiss={() => setErrorMessage(null)}
          />
        )}

        <div className="w-full flex flex-col items-center">
          {isCurrentQuoteSaved && (
            <div
              data-testid="saved-indicator"
              className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-xs font-medium text-amber-200 shadow-sm"
            >
              <BookmarkCheck
                className="w-3.5 h-3.5 text-amber-300 shrink-0"
                aria-hidden="true"
              />
              <span>সংরক্ষিত</span>
            </div>
          )}

          {status === 'loading' ? (
            <LoadingCard
              aspectRatio={aspectRatio}
              background={selectedBackground}
            />
          ) : status === 'success' && generatedQuote ? (
            <QuoteCard
              key={generatedQuote.id}
              ref={cardRef}
              quote={{
                text: generatedQuote.text,
                author: generatedQuote.author,
              }}
              background={selectedBackground}
              aspectRatio={aspectRatio}
              fontFamily={fontFamily}
              fontSize={fontSize}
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
                background={selectedBackground}
                aspectRatio={aspectRatio}
                fontFamily={fontFamily}
                fontSize={fontSize}
              />
            </>
          ) : status === 'blocked' ? (
            <div
              role="status"
              className="w-full max-w-[500px] rounded-3xl border border-white/10 bg-white/5 backdrop-blur-lg p-8 md:p-10 shadow-2xl shadow-black/40 flex flex-col items-center justify-center text-center gap-4"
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
              quote={{
                text: generatedQuote.text,
                author: generatedQuote.author,
              }}
              background={selectedBackground}
              aspectRatio={aspectRatio}
              fontFamily={fontFamily}
              fontSize={fontSize}
            />
          ) : (
            <>
              <QuoteCard
                key={welcomeQuote.id}
                ref={cardRef}
                quote={welcomeQuote}
                background={selectedBackground}
                aspectRatio={aspectRatio}
                fontFamily={fontFamily}
                fontSize={fontSize}
              />
              {showWelcomeHint && (
                <p
                  data-testid="welcome-hint"
                  className="mt-4 text-xs sm:text-sm text-slate-400 text-center"
                >
                  নিজের কথায় একটা উক্তি বানাতে উপরে লেখো
                </p>
              )}
            </>
          )}
        </div>

        <div className="w-full space-y-6">
          {status !== 'blocked' && (
            <div className="w-full flex flex-col items-center gap-3">
              <div className="w-full max-w-xl flex justify-center">
                {status === 'success' ? (
                  <button
                    type="button"
                    onClick={handleRegenerate}
                    disabled={isLoading}
                    className={`${secondaryGlassButtonClass} w-full sm:max-w-md text-sm`}
                  >
                    <RefreshCw
                      className="w-4 h-4 shrink-0 text-indigo-300"
                      aria-hidden="true"
                    />
                    <span>আরেকটা</span>
                  </button>
                ) : status === 'fallback' ? (
                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={isLoading}
                    className={`${secondaryGlassButtonClass} w-full sm:max-w-md text-sm`}
                  >
                    <RefreshCw
                      className="w-4 h-4 shrink-0 text-indigo-300"
                      aria-hidden="true"
                    />
                    <span>আবার AI দিয়ে চেষ্টা</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNextClassicQuote}
                    disabled={isLoading}
                    className={`${secondaryGlassButtonClass} w-full sm:max-w-md text-sm`}
                  >
                    <Sparkles
                      className="w-4 h-4 shrink-0 text-violet-300"
                      aria-hidden="true"
                    />
                    <span>নতুন উক্তি</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full max-w-xl">
                <button
                  type="button"
                  onClick={handleCopyText}
                  disabled={isLoading || !hasQuote}
                  className={`${secondaryGlassButtonClass} w-full`}
                >
                  <Copy
                    className="w-4 h-4 shrink-0 text-slate-300"
                    aria-hidden="true"
                  />
                  <span className="truncate">Copy Text</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={isExporting || isLoading || !hasQuote}
                  className={`${secondaryGlassButtonClass} w-full`}
                >
                  <Download
                    className="w-4 h-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {isExporting ? 'Exporting...' : 'Download Image'}
                  </span>
                </button>

                <button
                  type="button"
                  data-testid="share-btn"
                  onClick={handleShare}
                  disabled={isLoading || isSharing || !hasQuote}
                  className={`${secondaryGlassButtonClass} w-full`}
                >
                  <Share
                    className="w-4 h-4 shrink-0 text-sky-300"
                    aria-hidden="true"
                  />
                  <span className="truncate">Share</span>
                </button>

                <button
                  type="button"
                  data-testid="save-btn"
                  aria-pressed={isCurrentQuoteSaved}
                  onClick={handleToggleSave}
                  disabled={isLoading || !hasQuote}
                  className={`${secondaryGlassButtonClass} w-full ${
                    isCurrentQuoteSaved
                      ? 'bg-amber-500/15 border-amber-400/35 text-amber-200 hover:bg-amber-500/20 hover:border-amber-400/50'
                      : ''
                  }`}
                >
                  {isCurrentQuoteSaved ? (
                    <BookmarkCheck
                      className="w-4 h-4 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <Bookmark
                      className="w-4 h-4 shrink-0 text-amber-300/90"
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">
                    {isCurrentQuoteSaved ? 'Saved' : 'Save'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {status !== 'blocked' && (
            <BackgroundSelector
              backgrounds={CARD_BACKGROUNDS}
              selectedBgId={selectedBgId}
              onSelect={setSelectedBgId}
            />
          )}

          <div className="w-full flex flex-col items-center space-y-6">
            <div
              role="group"
              aria-label="Aspect ratio selector"
              className="inline-flex items-center gap-1.5 bg-white/5 backdrop-blur-lg p-1.5 rounded-2xl border border-white/10 shadow-lg"
            >
              <button
                type="button"
                data-aspect-ratio="1:1"
                aria-pressed={aspectRatio === '1:1'}
                onClick={() => setAspectRatio('1:1')}
                className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  aspectRatio === '1:1'
                    ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-md shadow-indigo-500/20'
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
                className={`min-h-[40px] px-4 py-1.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                  aspectRatio === '9:16'
                    ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-md shadow-indigo-500/20'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                Story (9:16)
              </button>
            </div>

            <CustomizerPanel
              fontFamily={fontFamily}
              setFontFamily={setFontFamily}
              fontSize={fontSize}
              setFontSize={setFontSize}
            />
          </div>
        </div>

        <div className="w-full space-y-4">
          <section
            aria-label="সাম্প্রতিক তৈরি উক্তি"
            className="w-full bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl overflow-hidden shadow-xl"
          >
            <button
              type="button"
              onClick={() => setIsHistoryOpen((prev) => !prev)}
              aria-expanded={isHistoryOpen}
              className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-slate-200 hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <span className="inline-flex items-center gap-2.5">
                <History
                  className="w-4 h-4 text-indigo-300 shrink-0"
                  aria-hidden="true"
                />
                <span>সাম্প্রতিক উক্তি</span>
                <span className="inline-flex items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-400/30 px-2.5 py-0.5 text-xs font-medium text-indigo-200">
                  {history.length}
                </span>
              </span>
              {isHistoryOpen ? (
                <ChevronUp
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              )}
            </button>

            {isHistoryOpen && (
              <div className="border-t border-white/10 p-4 sm:p-5">
                {history.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-400 text-center py-4">
                    এখনো কোনো উক্তি তৈরি হয়নি। উপরে তোমার মনের কথা লিখে শুরু করো।
                  </p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {history.map((item, idx) => {
                      const chip = EMOTION_CHIP_MAP[item.emotion]
                      const isItemSaved = savedTextSet.has(item.text.trim())
                      return (
                        <li
                          key={`${item.ts}-${idx}-${item.text.slice(0, 16)}`}
                          className="relative"
                        >
                          <button
                            type="button"
                            onClick={() => handleSelectHistoryItem(item)}
                            className="w-full text-left bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 rounded-2xl p-4 pr-12 transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-black/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 flex flex-col gap-2"
                          >
                            <div className="flex items-center flex-wrap gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                                <span aria-hidden="true">{chip.emoji}</span>
                                <span>{chip.labelBn}</span>
                              </span>
                              {isItemSaved && (
                                <span
                                  data-testid="history-saved-badge"
                                  className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[11px] font-medium text-amber-200"
                                >
                                  <BookmarkCheck
                                    className="w-3 h-3 text-amber-300 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span>সংরক্ষিত</span>
                                </span>
                              )}
                            </div>
                            <p className="font-tiro text-sm sm:text-base text-slate-100 leading-relaxed line-clamp-2">
                              {item.text}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label="ইতিহাস থেকে মুছো"
                            data-testid="delete-history-item"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteHistoryItem(idx)
                            }}
                            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 border border-transparent hover:border-rose-400/30 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
          </section>

          <section
            aria-label="সংরক্ষিত উক্তি"
            data-testid="saved-quotes-section"
            className="w-full bg-white/5 backdrop-blur-lg border border-white/10 rounded-3xl overflow-hidden shadow-xl"
          >
            <button
              type="button"
              onClick={() => setIsSavedOpen((prev) => !prev)}
              aria-expanded={isSavedOpen}
              className="w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left text-sm font-semibold text-slate-200 hover:bg-white/5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <span className="inline-flex items-center gap-2.5">
                <Bookmark
                  className="w-4 h-4 text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <span>সংরক্ষিত উক্তি</span>
                <span className="inline-flex items-center justify-center rounded-full bg-amber-500/20 border border-amber-400/30 px-2.5 py-0.5 text-xs font-medium text-amber-200">
                  {savedQuotes.length}
                </span>
              </span>
              {isSavedOpen ? (
                <ChevronUp
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              )}
            </button>

            {isSavedOpen && (
              <div className="border-t border-white/10 p-4 sm:p-5">
                {savedQuotes.length === 0 ? (
                  <p className="text-xs sm:text-sm text-slate-400 text-center py-4">
                    এখনো কোনো উক্তি সংরক্ষণ করা হয়নি। পছন্দের উক্তিতে Save বাটনে ক্লিক করো।
                  </p>
                ) : (
                  <ul className="flex flex-col gap-3">
                    {savedQuotes.map((item) => {
                      const chip = item.emotion
                        ? EMOTION_CHIP_MAP[item.emotion]
                        : undefined
                      return (
                        <li key={item.id} className="relative">
                          <button
                            type="button"
                            onClick={() => handleSelectSavedItem(item)}
                            className="w-full text-left bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 rounded-2xl p-4 pr-12 transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-black/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 flex flex-col gap-2"
                          >
                            <div className="flex items-center flex-wrap gap-2">
                              {chip ? (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                                  <span aria-hidden="true">{chip.emoji}</span>
                                  <span>{chip.labelBn}</span>
                                </span>
                              ) : item.author ? (
                                <span className="inline-flex items-center rounded-full bg-white/10 border border-white/10 px-2.5 py-0.5 text-xs font-medium text-slate-200">
                                  — {item.author}
                                </span>
                              ) : null}
                            </div>
                            <p className="font-tiro text-sm sm:text-base text-slate-100 leading-relaxed line-clamp-2">
                              {item.text}
                            </p>
                          </button>
                          <button
                            type="button"
                            aria-label="সংরক্ষণ থেকে মুছো"
                            data-testid="delete-saved-item"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteSavedItem(item.id)
                            }}
                            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 border border-transparent hover:border-rose-400/30 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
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

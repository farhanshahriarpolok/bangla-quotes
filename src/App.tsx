import { useCallback, useRef, useState } from 'react'
import { Copy, Download, Sparkles } from 'lucide-react'
import { toPng } from 'html-to-image'
import { BANGLA_QUOTES, type Quote } from './data/quotes'
import { QUOTE_THEMES, type Theme } from './data/themes'
import {
  QuoteCard,
  type AspectRatio,
  type QuoteFontFamily,
  type QuoteFontSize,
} from './components/QuoteCard'
import { ThemeSelector } from './components/ThemeSelector'
import { CustomizerPanel } from './components/CustomizerPanel'
import { Toast } from './components/Toast'

function getRandomQuote(excludeId?: string): Quote {
  if (BANGLA_QUOTES.length <= 1) {
    return BANGLA_QUOTES[0]
  }
  const pool = excludeId
    ? BANGLA_QUOTES.filter((item) => item.id !== excludeId)
    : BANGLA_QUOTES
  return pool[Math.floor(Math.random() * pool.length)]
}

function App() {
  const cardRef = useRef<HTMLDivElement>(null)
  const [currentQuote, setCurrentQuote] = useState<Quote>(() => getRandomQuote())
  const [currentTheme, setCurrentTheme] = useState<Theme>(QUOTE_THEMES[0])
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1')
  const [fontFamily, setFontFamily] = useState<QuoteFontFamily>('tiro')
  const [fontSize, setFontSize] = useState<QuoteFontSize>('md')
  const [isExporting, setIsExporting] = useState(false)
  const [toastMessage, setToastMessage] = useState('')
  const [isToastVisible, setIsToastVisible] = useState(false)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setIsToastVisible(true)
  }

  const handleCloseToast = useCallback(() => {
    setIsToastVisible(false)
  }, [])

  const generateRandomQuote = () => {
    setCurrentQuote((prev) => getRandomQuote(prev.id))
  }

  const handleCopyText = async () => {
    const formattedQuote = `"${currentQuote.text}" — ${currentQuote.author}`
    try {
      await navigator.clipboard.writeText(formattedQuote)
      showToast('Quote copied to clipboard!')
    } catch (error) {
      console.error('Failed to copy quote text:', error)
      showToast('Failed to copy quote.')
    }
  }

  const handleDownload = async () => {
    if (!cardRef.current || isExporting) {
      return
    }
    setIsExporting(true)
    try {
      await document.fonts.ready
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor:
          currentTheme.id === 'dark-glass' ? '#020617' : undefined,
      })
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = 'bangla-quote.png'
      link.click()
      showToast('Image downloaded successfully!')
    } catch (error) {
      console.error('Failed to export quote card image:', error)
    } finally {
      setIsExporting(false)
    }
  }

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

        <QuoteCard
          key={currentQuote.id}
          ref={cardRef}
          quote={currentQuote}
          theme={currentTheme}
          aspectRatio={aspectRatio}
          fontFamily={fontFamily}
          fontSize={fontSize}
        />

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

        <div className="mt-6 w-full max-w-xl flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={generateRandomQuote}
            className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-indigo-950/60 transition-all duration-200 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>নতুন উক্তি</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-slate-950 shadow-lg shadow-emerald-950/60 transition-all duration-200 hover:from-emerald-400 hover:to-teal-400 hover:shadow-emerald-500/25 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>{isExporting ? 'Exporting...' : 'Download Image'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyText}
            className="min-h-[44px] inline-flex items-center justify-center gap-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-6 sm:px-7 py-3 text-sm sm:text-base font-semibold text-slate-100 shadow-lg shadow-slate-950/50 transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            <Copy className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Copy Text</span>
          </button>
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

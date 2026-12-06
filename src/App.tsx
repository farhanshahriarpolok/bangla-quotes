import { useState } from 'react'
import { Sparkles } from 'lucide-react'
import { BANGLA_QUOTES, type Quote } from './data/quotes'
import { QUOTE_THEMES, type Theme } from './data/themes'
import { QuoteCard } from './components/QuoteCard'
import { ThemeSelector } from './components/ThemeSelector'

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
  const [currentQuote, setCurrentQuote] = useState<Quote>(() => getRandomQuote())
  const [currentTheme, setCurrentTheme] = useState<Theme>(QUOTE_THEMES[0])

  const generateRandomQuote = () => {
    setCurrentQuote((prev) => getRandomQuote(prev.id))
  }

  return (
    <main className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center p-6 bg-slate-950 text-slate-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[36rem] rounded-full bg-indigo-600/15 blur-3xl"
      />
      <div className="relative z-10 w-full flex flex-col items-center">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50 mb-8 text-center">
          Bangla Quote Generator
        </h1>

        <QuoteCard quote={currentQuote} theme={currentTheme} />

        <div className="mt-6">
          <ThemeSelector
            themes={QUOTE_THEMES}
            currentTheme={currentTheme}
            onSelectTheme={setCurrentTheme}
          />
        </div>

        <button
          type="button"
          onClick={generateRandomQuote}
          className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-indigo-950/60 transition-all duration-200 hover:from-indigo-500 hover:to-violet-500 hover:shadow-indigo-500/25 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          <Sparkles className="w-5 h-5" aria-hidden="true" />
          <span>নতুন উক্তি</span>
        </button>
      </div>
    </main>
  )
}

export default App

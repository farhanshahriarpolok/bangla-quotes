export interface Theme {
  id: string
  name: string
  bgGradient: string
  textColor: string
  authorColor: string
  cardBg: string
}

export const QUOTE_THEMES: Theme[] = [
  {
    id: 'dark-glass',
    name: 'Dark Glass',
    bgGradient: 'bg-slate-900/50 backdrop-blur-md',
    cardBg: 'border-slate-800/80',
    textColor: 'text-slate-100',
    authorColor: 'text-slate-400',
  },
  {
    id: 'sunset',
    name: 'Sunset',
    bgGradient: 'bg-gradient-to-br from-orange-500 via-rose-500 to-pink-600',
    cardBg: 'border-white/20',
    textColor: 'text-white',
    authorColor: 'text-orange-100',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    bgGradient: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900',
    cardBg: 'border-indigo-800/60',
    textColor: 'text-slate-100',
    authorColor: 'text-indigo-300',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    bgGradient: 'bg-gradient-to-br from-amber-50 to-amber-100',
    cardBg: 'border-amber-300/80',
    textColor: 'text-stone-800',
    authorColor: 'text-stone-600',
  },
  {
    id: 'neon',
    name: 'Neon',
    bgGradient: 'bg-black',
    cardBg: 'border-emerald-500/50 shadow-emerald-500/15',
    textColor: 'text-emerald-400',
    authorColor: 'text-emerald-300/80',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    bgGradient: 'bg-gradient-to-br from-cyan-900 via-teal-900 to-slate-950',
    cardBg: 'border-cyan-700/50',
    textColor: 'text-cyan-50',
    authorColor: 'text-cyan-300',
  },
]

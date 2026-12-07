export interface CardBackground {
  id: string
  name: string
  class: string
  textColor: string
  isDark: boolean
  exportBg: string
}

export const CARD_BACKGROUNDS: CardBackground[] = [
  {
    id: 'dark-glass',
    name: 'ডার্ক গ্লাস',
    class: 'bg-slate-900/40 backdrop-blur-md border border-slate-700',
    textColor: 'text-white',
    isDark: true,
    exportBg: '#0f172a',
  },
  {
    id: 'midnight',
    name: 'মিডনাইট',
    class: 'bg-slate-900 border border-slate-800',
    textColor: 'text-white',
    isDark: true,
    exportBg: '#0f172a',
  },
  {
    id: 'cream',
    name: 'ক্রিম',
    class: 'bg-[#FDFDFD] border border-slate-200',
    textColor: 'text-slate-800',
    isDark: false,
    exportBg: '#FDFDFD',
  },
  {
    id: 'pastel-pink',
    name: 'গোলাপি',
    class: 'bg-[#FCE4EC] border border-pink-200',
    textColor: 'text-slate-800',
    isDark: false,
    exportBg: '#FCE4EC',
  },
  {
    id: 'pastel-blue',
    name: 'আকাশি',
    class: 'bg-[#E3F2FD] border border-sky-200',
    textColor: 'text-slate-800',
    isDark: false,
    exportBg: '#E3F2FD',
  },
  {
    id: 'sunset',
    name: 'সানসেট',
    class:
      'bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 border border-white/20',
    textColor: 'text-white',
    isDark: true,
    exportBg: '#ec4899',
  },
  {
    id: 'ocean',
    name: 'সাগর',
    class: 'bg-gradient-to-br from-blue-400 to-teal-500 border border-white/20',
    textColor: 'text-white',
    isDark: true,
    exportBg: '#0d9488',
  },
  {
    id: 'forest',
    name: 'অরণ্য',
    class:
      'bg-gradient-to-br from-green-500 to-emerald-700 border border-white/20',
    textColor: 'text-white',
    isDark: true,
    exportBg: '#047857',
  },
  {
    id: 'lavender',
    name: 'ল্যাভেন্ডার',
    class:
      'bg-gradient-to-br from-purple-200 to-pink-300 border border-purple-300/60',
    textColor: 'text-slate-800',
    isDark: false,
    exportBg: '#e9d5ff',
  },
  {
    id: 'vintage',
    name: 'ভিন্টেজ',
    class:
      'bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-300/80',
    textColor: 'text-slate-800',
    isDark: false,
    exportBg: '#fef3c7',
  },
  {
    id: 'neon',
    name: 'নিয়ন',
    class: 'bg-black border border-emerald-500/50',
    textColor: 'text-emerald-400',
    isDark: true,
    exportBg: '#000000',
  },
  {
    id: 'royal',
    name: 'রয়্যাল',
    class:
      'bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-800 border border-white/20',
    textColor: 'text-white',
    isDark: true,
    exportBg: '#4f46e5',
  },
]

import type { Emotion } from './types'

export const EMOTIONS: Emotion[] = [
  'love',
  'loneliness',
  'sadness',
  'heartbreak',
  'nostalgia',
  'hope',
  'anger',
  'gratitude',
  'anxiety',
  'patriotism',
  'resentment',
  'despair',
  'secret',
  'waiting',
  'guilt',
  'annoyance',
  'fear',
  'conflict',
  'indifference',
]

export function isEmotion(s: unknown): s is Emotion {
  return typeof s === 'string' && (EMOTIONS as readonly string[]).includes(s)
}

const EMOTION_KEYWORDS: Array<{ emotion: Emotion; keywords: string[] }> = [
  {
    emotion: 'heartbreak',
    keywords: [
      'ভাঙা',
      'বিচ্ছেদ',
      'হারিয়ে',
      'ভুলে গেছে',
      'ছেড়ে গেছে',
      'heartbreak',
      'breakup',
      'broken heart',
      'bicched',
      'bhanga',
    ],
  },
  {
    emotion: 'loneliness',
    keywords: [
      'একা',
      'একাকী',
      'নিঃসঙ্গ',
      'সঙ্গীহীন',
      'alone',
      'lonely',
      'loneliness',
      'eka',
      'ekaki',
    ],
  },
  {
    emotion: 'sadness',
    keywords: [
      'কষ্ট',
      'দুঃখ',
      'কান্না',
      'বেদনা',
      'মন খারাপ',
      'sad',
      'cry',
      'crying',
      'koshto',
      'dukkho',
      'kanna',
      'mon kharap',
    ],
  },
  {
    emotion: 'love',
    keywords: [
      'ভালোবাস',
      'ভালবাস',
      'প্রেম',
      'মায়া',
      'প্রিয়জন',
      'love',
      'loving',
      'prem',
      'bhalobash',
      'valobash',
    ],
  },
  {
    emotion: 'nostalgia',
    keywords: [
      'স্মৃতি',
      'পুরনো',
      'শৈশব',
      'ছেলেবেলা',
      'আগের দিন',
      'nostalgia',
      'memory',
      'memories',
      'smriti',
      'purono',
      'shoishob',
    ],
  },
  {
    emotion: 'anger',
    keywords: [
      'রাগ',
      'ক্ষোভ',
      'ক্রোধ',
      'মেজাজ',
      'angry',
      'anger',
      'furious',
      'rag',
    ],
  },
  {
    emotion: 'gratitude',
    keywords: [
      'কৃতজ্ঞ',
      'ধন্যবাদ',
      'শুকরিয়া',
      'আলহামদুলিল্লাহ',
      'grateful',
      'gratitude',
      'thank',
      'thanks',
      'dhonnobad',
      'shukriya',
      'kritoggo',
    ],
  },
  {
    emotion: 'anxiety',
    keywords: [
      'চিন্তা',
      'উদ্বেগ',
      'অস্থির',
      'দুশ্চিন্তা',
      'anxious',
      'anxiety',
      'tension',
      'stress',
      'worry',
      'chinta',
      'osthir',
    ],
  },
  {
    emotion: 'patriotism',
    keywords: [
      'দেশ',
      'বাংলাদেশ',
      'মাতৃভূমি',
      'স্বাধীনতা',
      'মুক্তিযুদ্ধ',
      'patriot',
      'patriotism',
      'bangladesh',
      'desh',
      'shadhinota',
      'matribhumi',
    ],
  },
  {
    emotion: 'resentment',
    keywords: [
      'অভিমান',
      'অভিমানী',
      'abhimann',
      'obhiman',
      'resentment',
    ],
  },
  {
    emotion: 'despair',
    keywords: [
      'হতাশা',
      'হতাশ',
      'নিরাশা',
      'নিরাশ',
      'hotasha',
      'hotash',
      'despair',
      'hopeless',
    ],
  },
  {
    emotion: 'secret',
    keywords: [
      'গোপন',
      'গোপনীয়তা',
      'লুকিয়ে',
      'কাউকে বলিনি',
      'secret',
      'gopon',
      'lukiye',
    ],
  },
  {
    emotion: 'waiting',
    keywords: [
      'অপেক্ষা',
      'দাঁড়িয়ে আছি',
      'পথ চেয়ে',
      'waiting',
      'opekkha',
    ],
  },
  {
    emotion: 'guilt',
    keywords: [
      'অপরাধবোধ',
      'ভুল করেছি',
      'অনুতাপ',
      'দোষী',
      'guilt',
      'guilty',
      'oporadh',
      'onutap',
    ],
  },
  {
    emotion: 'annoyance',
    keywords: [
      'বিরক্ত',
      'বিরক্তি',
      'জ্বালাতন',
      'annoy',
      'annoyed',
      'annoyance',
      'irritated',
      'birokto',
      'birokti',
    ],
  },
  {
    emotion: 'fear',
    keywords: [
      'ভয়',
      'ডর',
      'আতঙ্ক',
      'fear',
      'scared',
      'afraid',
      'bhoy',
      'dor',
    ],
  },
  {
    emotion: 'conflict',
    keywords: [
      'দ্বিধা',
      'দ্বন্দ্ব',
      'বুঝতে পারছি না',
      'দোটানা',
      'conflict',
      'dilemma',
      'confused',
      'didha',
      'dotana',
    ],
  },
  {
    emotion: 'indifference',
    keywords: [
      'উদাসীন',
      'উদাসীনতা',
      'কিছুই যায় আসে না',
      'indifference',
      'indifferent',
      'udashin',
      'udashinota',
    ],
  },
  {
    emotion: 'hope',
    keywords: [
      'আশা',
      'স্বপ্ন',
      'নতুন দিন',
      'ভরসা',
      'আলো',
      'hope',
      'hopeful',
      'dream',
      'asha',
      'shopno',
    ],
  },
]

export function pickEmotionFromText(text: string): Emotion {
  const normalized = text.trim().toLowerCase()
  for (const { emotion, keywords } of EMOTION_KEYWORDS) {
    for (const kw of keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        return emotion
      }
    }
  }
  return 'hope'
}

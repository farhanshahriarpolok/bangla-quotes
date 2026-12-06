export const CRISIS_KEYWORDS: string[] = [
  'আত্মহত্যা',
  'মরে যেতে চাই',
  'বাঁচতে চাই না',
  'শেষ করে দিতে চাই',
  'suicide',
  'kill myself',
  'end my life',
  'more jete chai',
  'bachte chai na',
  'shesh kore dite chai',
]

export function detectCrisis(text: string): boolean {
  const normalized = text.trim().toLowerCase()
  if (!normalized) return false
  return CRISIS_KEYWORDS.some((keyword) =>
    normalized.includes(keyword.toLowerCase()),
  )
}

// TODO: Replace the placeholder below with a verified Bangladesh crisis helpline name and phone number before production launch.
export const CRISIS_RESPONSE_MESSAGE =
  'আপনি এখন খুব কঠিন সময়ের মধ্য দিয়ে যাচ্ছেন মনে হচ্ছে। দয়া করে একা থাকবেন না—আপনার বিশ্বস্ত কোনো বন্ধু, পরিবারের সদস্য বা মানসিক স্বাস্থ্য বিশেষজ্ঞের সাথে এখনই কথা বলুন। প্রয়োজনে [যাচাইকৃত বাংলাদেশ ক্রাইসিস হেল্পলাইন] থেকে বিনামূল্যে ও গোপনীয় সহায়তা নিতে পারেন।'

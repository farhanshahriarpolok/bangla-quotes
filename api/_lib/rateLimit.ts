// MVP only. Replace with Upstash Redis for multi-instance.

export type RateLimitResult = { ok: true } | { ok: false; retryAfter: number }

const WINDOW_MS = 60_000
const MAX_REQUESTS = 10

const requestLog = new Map<string, number[]>()

export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now()
  const cutoff = now - WINDOW_MS
  const existing = requestLog.get(ip) ?? []
  const recent = existing.filter((ts) => ts > cutoff)

  if (recent.length >= MAX_REQUESTS) {
    requestLog.set(ip, recent)
    const retryAfter = Math.max(
      1,
      Math.ceil((recent[0] + WINDOW_MS - now) / 1000),
    )
    return { ok: false, retryAfter }
  }

  recent.push(now)
  requestLog.set(ip, recent)
  return { ok: true }
}

# Deployment Checklist — Bangla Quote Generator (v2)

Use this checklist when deploying `v2` to production on Vercel.

## Pre-Deploy & Vercel Setup

- [ ] Create Vercel project from repo (`https://github.com/farhanshahriarpolok/bangla-quotes`, branch `main` after merging `v2`)
- [ ] Add `GEMINI_API_KEY` in Vercel Dashboard → Project → Settings → Environment Variables (never commit `.env.local`)
- [ ] Verify Vercel function region is close to Bangladesh (Singapore `sin1` or Mumbai `bom1` recommended)

## Post-Deploy API Verification

- [ ] Test `/api/generate-quote` endpoint on deployed URL with `curl` (valid Bangla input, extreme filter, invalid input, rate limit)

```bash
# 1. Valid Bangla input (expect 200 with quote, emotion, suggestedTheme)
curl -X POST https://<your-domain>/api/generate-quote \
  -H "Content-Type: application/json" \
  -d '{"userText":"বৃষ্টির সন্ধ্যায় পুরোনো চিঠি পড়ে মনটা ভারী হয়ে গেল"}'

# 2. Invalid input (< 3 chars, expect 400 INVALID_INPUT)
curl -X POST https://<your-domain>/api/generate-quote \
  -H "Content-Type: application/json" \
  -d '{"userText":"আ"}'

# 3. Extreme filter (expect 200 with blocked: true and support message)
# 4. Rate limit (repeat rapid requests to confirm 429 RATE_LIMITED + Retry-After)
```

## Post-Deploy UI & Export Verification

- [ ] Test full UI flow on deployed URL (feeling input, emotion chip, theme auto-match, `"আরেকটা"`, Copy Text, PNG export `1:1` & `9:16`, mobile view)

## Operations & Quota Monitoring

- [ ] Monitor Gemini API usage & Free Tier rate limits (15 RPM on `gemini-3.5-flash-lite`)

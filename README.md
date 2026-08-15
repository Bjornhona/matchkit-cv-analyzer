# MatchKit

Paste a CV and a job description; get a match score, gap analysis, missing keywords and rewrite suggestions.

Live: https://matchkit-cv-analyzer.vercel.app

![The MatchKit analysis view](/public/matchkit-screenshot.png)

MatchKit compares a CV against one job posting and returns a structured assessment rather than generic advice. It is for developers tailoring an application to a single role. There is no sign-up and no file upload.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4
- Gemini `gemini-2.5-flash` via `@google/genai`
- Zod
- Upstash Redis + `@upstash/ratelimit`
- Vercel

## Engineering notes

**No persistence, by design.** No database, no accounts, no sessions, no file upload. CV text arrives in a request body, lives in a local variable, and is gone once the response returns. That rules out analysis history. But whole CVs carry addresses, employment history and sometimes dates of birth; storing them means a retention policy, a deletion path and a breach surface. Error logging is narrowed to `error.message`: full error objects can carry the payload into logs.

**Shape guarantees are not value guarantees.** The Gemini call sets `responseMimeType: "application/json"` with a `responseSchema`, so the reply is JSON by construction, then parsed through Zod. Both are needed: a schema constrains shape, not values — a `matchScore` of 140 passes the API schema but fails Zod. Schema failure retries once, then returns 502. Failures stay distinct rather than collapsing into one 500: 429 quota, 504 timeout, 502 malformed, 503 upstream.

**Hybrid keyword matching.** "Which job-description terms are missing from the CV" is a set difference, computed in TypeScript against a curated vocabulary. The driver was variance, not inaccuracy: the model returned 16 keywords across two pairs with zero false positives, but two runs of the same pair gave different sets. A vocabulary has a recall ceiling, so model output supplements it, each term passing the same check: traceable to the posting, absent from the CV, not already covered. Outside the vocabulary, local returned 0 terms and the hybrid 8.

**Fail-closed rate limiting.** `/api/analyze` is public, unauthenticated, and spends my own Gemini quota. Missing Upstash credentials throw at module load in production rather than deploying an unprotected endpoint. `next build` also runs with `NODE_ENV=production`, so the check exempts `NEXT_PHASE === "phase-production-build"` — credentials are a runtime concern and CI must build without them. Measured: the tenth request in an hour returns 429 with `Retry-After`.

**`thinkingBudget: 0`.** Measured on one pair: 4.2x faster (12,148ms to 2,909ms), 2.8x fewer tokens (3,046 to 1,077), more output (427 to 520). `maxOutputTokens: 1000` alone would have broken the endpoint: thinking tokens bill against that cap, so reasoning consumed 959 of 1,000 and the JSON truncated mid-string.

## Setup

Node 20.9+ and a paid-tier Gemini API key.

```bash
cp .env.example .env.local
npm install
npm run dev
```

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini API access |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limiting; required in production |

The paid tier is not optional: the in-app privacy notice states that submitted content is not used to train Google's models, which holds on the paid tier only.

## Known limitations

- Keyword recall is capped by the vocabulary: 92 terms, 158 surface forms. The supplement covers unlisted stacks, but the list needs maintenance; local terms take slots first, so an unlisted technology can be crowded out.
- The matcher allows a trailing hyphen, so "Java-like rigour" reports Java. Tightening it breaks `Next.js` and `CI/CD`, which occur more often.
- `error.tsx` uses `unstable_retry` (Next 16.2). Expect a rename.
- No test suite; the keyword logic is pure functions and the obvious first target.
- Prompts are inline constants with no versioning or eval harness.

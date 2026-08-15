import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

/**
 * 10 analyses per IP per hour.
 *
 * /api/analyze is public and unauthenticated, and every call spends the
 * project's own Gemini quota — so the limiter is the only thing standing
 * between the endpoint and an unbounded bill.
 *
 * Production fails closed: missing credentials throw here, at module load,
 * so a misconfigured deploy breaks loudly instead of quietly serving an
 * unprotected endpoint. Development falls back to no limiting so that
 * `next dev` works without an Upstash account.
 */
const hasUpstashCredentials =
  !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

// `next build` also runs with NODE_ENV=production and imports this module to
// collect route metadata. Credentials are a runtime concern, not a build-time
// one, so exempt the build phase — otherwise CI cannot build without secrets.
const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

if (
  process.env.NODE_ENV === "production" &&
  !isBuildPhase &&
  !hasUpstashCredentials
) {
  throw new Error(
    "Missing UPSTASH_REDIS_REST_URL and/or UPSTASH_REDIS_REST_TOKEN. " +
      "/api/analyze spends the project's Gemini quota and must not be " +
      "deployed without rate limiting. Set both variables in the Vercel " +
      "project settings."
  );
}

export const ratelimit = hasUpstashCredentials
  ? new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(10, "1 h"),
      prefix: "matchkit:analyze",
      analytics: true,
    })
  : null;

/**
 * Best-effort client IP. NextRequest has no `.ip` in Next 16, so read the
 * proxy headers Vercel sets. `x-forwarded-for` may be a comma-separated
 * chain; the first entry is the original client.
 */
export function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return headers.get("x-real-ip")?.trim() ?? "unknown";
}

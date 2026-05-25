import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type RateLimitResult = { ok: boolean; remaining?: number };

const memoryBuckets = new Map<string, number[]>();

function inMemorySlidingWindow(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  const start = now - windowMs;
  const arr = memoryBuckets.get(key) ?? [];
  const recent = arr.filter((t) => t >= start);
  recent.push(now);
  memoryBuckets.set(key, recent);
  return { ok: recent.length <= limit, remaining: Math.max(0, limit - recent.length) };
}

const redis =
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
    ? Redis.fromEnv()
    : null;

const ratelimit = redis
  ? new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(30, "1 m"),
    })
  : null;

export async function checkRateLimit(key: string): Promise<RateLimitResult> {
  if (ratelimit) {
    const res = await ratelimit.limit(key);
    return { ok: res.success, remaining: res.remaining };
  }
  return inMemorySlidingWindow(key, 30, 60_000);
}


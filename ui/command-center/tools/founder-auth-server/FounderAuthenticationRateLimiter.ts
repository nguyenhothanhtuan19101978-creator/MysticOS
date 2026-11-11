export interface FounderRateLimitDecision {
  allowed: boolean;
  retryAfterMs: number;
}

interface AttemptBucket {
  attempts: number;
  windowStartedAt: number;
  blockedUntil: number;
}

export interface FounderAuthenticationRateLimiterOptions {
  maxAttempts?: number;
  windowMs?: number;
  blockMs?: number;
  maxTrackedKeys?: number;
  now?: () => number;
}
function containsControlCharacters(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}
/**
 * Process-local abuse control for a single-host authentication service.
 * consumeAttempt() reserves an attempt synchronously before expensive scrypt
 * work, so concurrent requests cannot all pass a check-then-record race.
 *
 * Keys must come from trusted server transport metadata, never request JSON.
 * This limiter is not distributed and resets when the process restarts.
 */
export class FounderAuthenticationRateLimiter {
  private readonly buckets = new Map<string, AttemptBucket>();
  private readonly maxAttempts: number;
  private readonly windowMs: number;
  private readonly blockMs: number;
  private readonly maxTrackedKeys: number;
  private readonly now: () => number;

  constructor(options: FounderAuthenticationRateLimiterOptions = {}) {
    this.maxAttempts = options.maxAttempts ?? 5;
    this.windowMs = options.windowMs ?? 15 * 60 * 1000;
    this.blockMs = options.blockMs ?? 15 * 60 * 1000;
    this.maxTrackedKeys = options.maxTrackedKeys ?? 1024;
    this.now = options.now ?? Date.now;

    if (
      !Number.isInteger(this.maxAttempts) ||
      this.maxAttempts < 1 ||
      !Number.isFinite(this.windowMs) ||
      this.windowMs < 1 ||
      !Number.isFinite(this.blockMs) ||
      this.blockMs < 1 ||
      !Number.isInteger(this.maxTrackedKeys) ||
      this.maxTrackedKeys < 1
    ) {
      throw new Error(
        "Invalid Founder authentication rate-limit configuration",
      );
    }
  }

  consumeAttempt(key: string): FounderRateLimitDecision {
    this.validateKey(key);
    const now = this.now();
    let bucket = this.buckets.get(key);

    if (bucket?.blockedUntil > now) {
      return { allowed: false, retryAfterMs: bucket.blockedUntil - now };
    }

    if (
      bucket &&
      (now - bucket.windowStartedAt >= this.windowMs ||
        (bucket.blockedUntil > 0 && bucket.blockedUntil <= now))
    ) {
      this.buckets.delete(key);
      bucket = undefined;
    }

    this.pruneExpired(now);
    if (!bucket) {
      if (this.buckets.size >= this.maxTrackedKeys) {
        // Fail closed rather than evicting an active attacker's bucket.
        return { allowed: false, retryAfterMs: this.blockMs };
      }
      bucket = { attempts: 0, windowStartedAt: now, blockedUntil: 0 };
      this.buckets.set(key, bucket);
    }

    if (bucket.attempts >= this.maxAttempts) {
      bucket.blockedUntil = now + this.blockMs;
      return { allowed: false, retryAfterMs: this.blockMs };
    }

    // Reserve synchronously before the caller performs asynchronous scrypt.
    bucket.attempts += 1;
    return { allowed: true, retryAfterMs: 0 };
  }

  recordSuccess(key: string): void {
    this.validateKey(key);
    this.buckets.delete(key);
  }

  private pruneExpired(now: number): void {
    for (const [key, bucket] of this.buckets) {
      if (
        bucket.blockedUntil <= now &&
        now - bucket.windowStartedAt >= this.windowMs
      ) {
        this.buckets.delete(key);
      }
    }
  }

  private validateKey(key: string): void {
    if (
      typeof key !== "string" ||
      key.length === 0 ||
      key.length > 128 ||
      key.trim() !== key ||
      containsControlCharacters(key)
    ) {
      throw new Error(
        "Founder rate-limit key must be a bounded trusted identifier",
      );
    }
  }
}

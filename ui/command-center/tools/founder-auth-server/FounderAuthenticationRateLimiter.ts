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

/**
 * Process-local abuse control for a single-host authentication service.
 *
 * Keys must be derived by the trusted server transport (for example, a
 * normalized remote address), never copied from an untrusted request body.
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
      throw new Error("Invalid Founder authentication rate-limit configuration");
    }
  }

  check(key: string): FounderRateLimitDecision {
    this.validateKey(key);
    const now = this.now();
    const existing = this.buckets.get(key);
    if (existing?.blockedUntil && existing.blockedUntil > now) {
      return { allowed: false, retryAfterMs: existing.blockedUntil - now };
    }

    if (existing && now - existing.windowStartedAt < this.windowMs) {
      return { allowed: true, retryAfterMs: 0 };
    }

    this.buckets.delete(key);
    this.pruneExpired(now);
    if (this.buckets.size >= this.maxTrackedKeys) {
      // Fail closed instead of evicting an active attacker's bucket.
      return { allowed: false, retryAfterMs: this.blockMs };
    }

    this.buckets.set(key, { attempts: 0, windowStartedAt: now, blockedUntil: 0 });
    return { allowed: true, retryAfterMs: 0 };
  }

  recordFailure(key: string): FounderRateLimitDecision {
    this.validateKey(key);
    const now = this.now();
    let bucket = this.buckets.get(key);
    if (!bucket || now - bucket.windowStartedAt >= this.windowMs) {
      this.buckets.delete(key);
      this.pruneExpired(now);
      if (this.buckets.size >= this.maxTrackedKeys) {
        return { allowed: false, retryAfterMs: this.blockMs };
      }
      bucket = { attempts: 0, windowStartedAt: now, blockedUntil: 0 };
      this.buckets.set(key, bucket);
    }

    bucket.attempts += 1;
    if (bucket.attempts >= this.maxAttempts) {
      bucket.blockedUntil = now + this.blockMs;
      return { allowed: false, retryAfterMs: this.blockMs };
    }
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
      /[\x00-\x1f\x7f]/.test(key)
    ) {
      throw new Error("Founder rate-limit key must be a bounded trusted identifier");
    }
  }
}

import { describe, expect, it } from "vitest";
import { FounderAuthenticationRateLimiter } from "./FounderAuthenticationRateLimiter.js";

describe("FounderAuthenticationRateLimiter", () => {
  it("allows attempts until the configured maximum, then blocks", () => {
    let now = 1_000;
    const limiter = new FounderAuthenticationRateLimiter({
      maxAttempts: 3,
      now: () => now,
    });

    expect(limiter.check("127.0.0.1").allowed).toBe(true);
    expect(limiter.recordFailure("127.0.0.1").allowed).toBe(true);
    expect(limiter.recordFailure("127.0.0.1").allowed).toBe(true);
    const blocked = limiter.recordFailure("127.0.0.1");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBe(15 * 60 * 1000);
    expect(limiter.check("127.0.0.1").allowed).toBe(false);

    now += 15 * 60 * 1000;
    expect(limiter.check("127.0.0.1").allowed).toBe(true);
  });

  it("isolates independent trusted source keys", () => {
    const limiter = new FounderAuthenticationRateLimiter({ maxAttempts: 1 });
    limiter.recordFailure("source-a");
    expect(limiter.check("source-a").allowed).toBe(false);
    expect(limiter.check("source-b").allowed).toBe(true);
  });

  it("clears a source bucket after successful authentication", () => {
    const limiter = new FounderAuthenticationRateLimiter({ maxAttempts: 1 });
    limiter.recordFailure("source-a");
    expect(limiter.check("source-a").allowed).toBe(false);
    limiter.recordSuccess("source-a");
    expect(limiter.check("source-a").allowed).toBe(true);
  });

  it("fails closed when the bounded key table is full", () => {
    const limiter = new FounderAuthenticationRateLimiter({
      maxTrackedKeys: 1,
    });
    limiter.recordFailure("source-a");
    expect(limiter.check("source-b").allowed).toBe(false);
  });

  it("rejects malformed source keys", () => {
    const limiter = new FounderAuthenticationRateLimiter();
    expect(() => limiter.check("")).toThrow();
    expect(() => limiter.check(" bad")).toThrow();
    expect(() => limiter.check("bad\nkey")).toThrow();
    expect(() => limiter.check("x".repeat(129))).toThrow();
  });
});

import { describe, expect, it } from "vitest";
import {
  DEFAULT_DEVICE_CLOCK_SKEW_SECONDS,
  isDeviceTimestampWithinSkew,
} from "./requestTimestamp";

describe("device request timestamp validation", () => {
  const now = 1_795_000_000;

  it("accepts timestamps within the five-minute window", () => {
    expect(isDeviceTimestampWithinSkew(now, now)).toBe(true);
    expect(isDeviceTimestampWithinSkew(now - 300, now)).toBe(true);
    expect(isDeviceTimestampWithinSkew(now + 300, now)).toBe(true);
    expect(DEFAULT_DEVICE_CLOCK_SKEW_SECONDS).toBe(300);
  });

  it("rejects timestamps outside the window", () => {
    expect(isDeviceTimestampWithinSkew(now - 301, now)).toBe(false);
    expect(isDeviceTimestampWithinSkew(now + 301, now)).toBe(false);
  });

  it("rejects invalid timestamp and skew values", () => {
    expect(isDeviceTimestampWithinSkew(Number.NaN, now)).toBe(false);
    expect(isDeviceTimestampWithinSkew(now, Number.POSITIVE_INFINITY)).toBe(false);
    expect(isDeviceTimestampWithinSkew(now, now, -1)).toBe(false);
    expect(isDeviceTimestampWithinSkew(0, now)).toBe(false);
  });
});

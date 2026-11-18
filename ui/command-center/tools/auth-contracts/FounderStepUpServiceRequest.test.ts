import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  FOUNDER_STEP_UP_SERVICE_PATH,
  signFounderStepUpServiceRequest,
  verifyFounderStepUpServiceRequest,
} from "./FounderStepUpServiceRequest.js";

describe("Founder step-up service request contract", () => {
  it("authenticates the exact method, path, timestamp, nonce, and body", () => {
    const key = randomBytes(32);
    const body = JSON.stringify({ secret: "fresh secret", zaloSessionDigest: "a".repeat(64) });
    const timestamp = 1_800_000_000_000;
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      key, "POST", FOUNDER_STEP_UP_SERVICE_PATH, timestamp, nonce, body,
    );

    expect(verifyFounderStepUpServiceRequest(
      key, "POST", FOUNDER_STEP_UP_SERVICE_PATH, String(timestamp), nonce, signature, body, timestamp,
    )).toBe(true);
    expect(verifyFounderStepUpServiceRequest(
      key, "POST", FOUNDER_STEP_UP_SERVICE_PATH, String(timestamp), nonce, signature, body + " ", timestamp,
    )).toBe(false);
    expect(verifyFounderStepUpServiceRequest(
      key, "GET", FOUNDER_STEP_UP_SERVICE_PATH, String(timestamp), nonce, signature, body, timestamp,
    )).toBe(false);
    expect(verifyFounderStepUpServiceRequest(
      key, "POST", "/wrong-path", String(timestamp), nonce, signature, body, timestamp,
    )).toBe(false);
  });

  it("rejects expired, malformed, and undersized-key requests", () => {
    const key = randomBytes(32);
    const body = "{}";
    const timestamp = 1_800_000_000_000;
    const nonce = randomBytes(32).toString("hex");
    const signature = signFounderStepUpServiceRequest(
      key, "POST", FOUNDER_STEP_UP_SERVICE_PATH, timestamp, nonce, body,
    );
    expect(verifyFounderStepUpServiceRequest(
      key, "POST", FOUNDER_STEP_UP_SERVICE_PATH, String(timestamp), nonce, signature, body, timestamp + 60_001,
    )).toBe(false);
    expect(verifyFounderStepUpServiceRequest(
      key, "POST", FOUNDER_STEP_UP_SERVICE_PATH, "not-a-time", nonce, signature, body, timestamp,
    )).toBe(false);
    expect(() => signFounderStepUpServiceRequest(
      randomBytes(31), "POST", FOUNDER_STEP_UP_SERVICE_PATH, timestamp, nonce, body,
    )).toThrow();
  });
});

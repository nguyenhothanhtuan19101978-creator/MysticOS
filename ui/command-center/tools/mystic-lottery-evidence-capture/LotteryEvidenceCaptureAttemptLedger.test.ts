import { describe, expect, it } from "vitest";
import {
  assertLotteryEvidenceCaptureAttemptTransition,
  validateLotteryEvidenceCaptureAttemptIdentity,
  validateLotteryEvidenceCaptureAttemptStorage,
} from "./LotteryEvidenceCaptureAttemptLedger.js";

const fingerprint = "sha256:" + "a".repeat(64);
const storageKey = "sha256/aa/" + "a".repeat(64);

describe("LotteryEvidenceCaptureAttemptLedger contract", () => {
  it("accepts a stable attempt identity and request fingerprint", () => {
    expect(() => validateLotteryEvidenceCaptureAttemptIdentity({
      captureAttemptId: "attempt-001",
      requestId: "request-001",
      requestFingerprint: fingerprint,
    })).not.toThrow();
  });

  it("rejects malformed attempt identity or non-SHA256 fingerprint", () => {
    expect(() => validateLotteryEvidenceCaptureAttemptIdentity({
      captureAttemptId: "../attempt",
      requestId: "request-001",
      requestFingerprint: fingerprint,
    })).toThrow("captureAttemptId");
    expect(() => validateLotteryEvidenceCaptureAttemptIdentity({
      captureAttemptId: "attempt-001",
      requestId: "request-001",
      requestFingerprint: "sha1:bad",
    })).toThrow("requestFingerprint");
  });

  it("allows only reserved -> stored -> audited transitions", () => {
    expect(() => assertLotteryEvidenceCaptureAttemptTransition("reserved", "stored")).not.toThrow();
    expect(() => assertLotteryEvidenceCaptureAttemptTransition("stored", "audited")).not.toThrow();
    expect(() => assertLotteryEvidenceCaptureAttemptTransition("reserved", "audited"))
      .toThrow("Invalid evidence capture attempt transition");
    expect(() => assertLotteryEvidenceCaptureAttemptTransition("audited", "stored"))
      .toThrow("Invalid evidence capture attempt transition");
    expect(() => assertLotteryEvidenceCaptureAttemptTransition("stored", "reserved"))
      .toThrow("Invalid evidence capture attempt transition");
  });

  it("requires the storage key to match the exact content digest", () => {
    expect(() => validateLotteryEvidenceCaptureAttemptStorage(fingerprint, storageKey)).not.toThrow();
    expect(() => validateLotteryEvidenceCaptureAttemptStorage(fingerprint, "sha256/bb/" + "b".repeat(64)))
      .toThrow("content-addressed");
    expect(() => validateLotteryEvidenceCaptureAttemptStorage("sha256:BAD", storageKey))
      .toThrow("SHA-256");
  });
});

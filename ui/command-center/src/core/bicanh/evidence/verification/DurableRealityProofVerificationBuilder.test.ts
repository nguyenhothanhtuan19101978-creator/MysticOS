import { describe, expect, it } from "vitest";

import { DefaultDurableRealityProofVerificationBuilder } from "./DurableRealityProofVerificationBuilder";

describe("DefaultDurableRealityProofVerificationBuilder", () => {
  it("builds a durable verified reality proof record", () => {
    const builder =
      new DefaultDurableRealityProofVerificationBuilder();

    const result = builder.build(
      {
        verified: true,
        integrityValid: true,
        proofValid: true,
        fingerprint: "abc123",
        expectedFingerprint: "abc123",
        reasons: [
          "INTEGRITY_VALID",
          "PROOF_VALID",
          "REALITY_PROOF_VERIFIED",
        ],
      },
      "2026-08-23T19:30:00.000Z",
    );

    expect(result.kind).toBe(
      "DURABLE_REALITY_PROOF_VERIFICATION",
    );
    expect(result.verified).toBe(true);
    expect(result.integrityValid).toBe(true);
    expect(result.proofValid).toBe(true);
    expect(result.fingerprint).toBe("abc123");
    expect(result.expectedFingerprint).toBe("abc123");
    expect(result.verifiedAt).toBe(
      "2026-08-23T19:30:00.000Z",
    );
  });

  it("preserves a rejected verification result", () => {
    const builder =
      new DefaultDurableRealityProofVerificationBuilder();

    const result = builder.build(
      {
        verified: false,
        integrityValid: false,
        proofValid: true,
        fingerprint: "tampered",
        expectedFingerprint: "original",
        reasons: [
          "INTEGRITY_INVALID",
          "PROOF_VALID",
          "REALITY_PROOF_REJECTED",
        ],
      },
      "2026-08-23T19:31:00.000Z",
    );

    expect(result.verified).toBe(false);
    expect(result.integrityValid).toBe(false);
    expect(result.proofValid).toBe(true);
    expect(result.reasons).toContain("INTEGRITY_INVALID");
    expect(result.reasons).toContain(
      "REALITY_PROOF_REJECTED",
    );
  });

  it("does not alter the original reasons collection", () => {
    const builder =
      new DefaultDurableRealityProofVerificationBuilder();

    const reasons = ["INTEGRITY_VALID", "PROOF_VALID"];

    const result = builder.build(
      {
        verified: true,
        integrityValid: true,
        proofValid: true,
        fingerprint: "same",
        expectedFingerprint: "same",
        reasons,
      },
      "2026-08-23T19:32:00.000Z",
    );

    expect(result.reasons).toEqual(reasons);
    expect(result.reasons).not.toBe(reasons);
  });
});

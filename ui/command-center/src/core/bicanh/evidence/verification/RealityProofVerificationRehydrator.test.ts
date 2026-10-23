import { describe, expect, it } from "vitest";

import { DefaultRealityProofVerificationRehydrator } from "./RealityProofVerificationRehydrator.js";

describe("DefaultRealityProofVerificationRehydrator", () => {
  it("rehydrates a serialized verified reality proof record", () => {
    const rehydrator =
      new DefaultRealityProofVerificationRehydrator();

    const result = rehydrator.rehydrate({
      serialized: JSON.stringify({
        kind: "REALITY_PROOF_VERIFICATION",
        verificationId: "verification-011",
        proofFingerprint: "sha256:abc123",
        state: "VERIFIED",
        verifiedAt: "2026-08-23T19:18:18.000Z",
        reasons: ["PROOF_INTEGRITY_VALID"],
      }),
    });

    expect(result).toEqual({
      kind: "REALITY_PROOF_VERIFICATION_REHYDRATED",
      verificationId: "verification-011",
      proofFingerprint: "sha256:abc123",
      state: "VERIFIED",
      verifiedAt: "2026-08-23T19:18:18.000Z",
      reasons: ["PROOF_INTEGRITY_VALID"],
    });
  });

  it("preserves a rejected verification state during rehydration", () => {
    const rehydrator =
      new DefaultRealityProofVerificationRehydrator();

    const result = rehydrator.rehydrate({
      serialized: JSON.stringify({
        kind: "REALITY_PROOF_VERIFICATION",
        verificationId: "verification-rejected",
        proofFingerprint: "sha256:def456",
        state: "REJECTED",
        verifiedAt: "2026-08-23T19:18:18.000Z",
        reasons: ["PROOF_FINGERPRINT_MISMATCH"],
      }),
    });

    expect(result.state).toBe("REJECTED");
    expect(result.reasons).toEqual([
      "PROOF_FINGERPRINT_MISMATCH",
    ]);
  });

  it("rejects malformed or incompatible serialized records", () => {
    const rehydrator =
      new DefaultRealityProofVerificationRehydrator();

    expect(() =>
      rehydrator.rehydrate({
        serialized: "{invalid-json}",
      }),
    ).toThrow(
      "REALITY_PROOF_VERIFICATION_REHYDRATION_INVALID_JSON",
    );

    expect(() =>
      rehydrator.rehydrate({
        serialized: JSON.stringify({
          kind: "WRONG_RECORD",
          verificationId: "invalid",
        }),
      }),
    ).toThrow(
      "REALITY_PROOF_VERIFICATION_REHYDRATION_INCOMPATIBLE_RECORD",
    );
  });
});

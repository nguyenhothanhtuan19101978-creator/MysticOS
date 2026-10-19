import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationContinuityVerifier,
} from "./RealityProofVerificationContinuityVerifier.js";

describe(
  "DefaultRealityProofVerificationContinuityVerifier",
  () => {
    it("proves continuity after verification rehydration", () => {
      const verifier =
        new DefaultRealityProofVerificationContinuityVerifier();

      const result = verifier.verify({
        original: {
          verificationId: "verification-012",
          proofFingerprint: "sha256:abc123",
          state: "VERIFIED",
          verifiedAt: "2026-08-23T19:18:18.000Z",
          reasons: ["PROOF_INTEGRITY_VALID"],
        },
        rehydrated: {
          verificationId: "verification-012",
          proofFingerprint: "sha256:abc123",
          state: "VERIFIED",
          verifiedAt: "2026-08-23T19:18:18.000Z",
          reasons: ["PROOF_INTEGRITY_VALID"],
        },
      });

      expect(result.continuous).toBe(true);
      expect(result.identityPreserved).toBe(true);
      expect(result.fingerprintPreserved).toBe(true);
      expect(result.statePreserved).toBe(true);
      expect(result.provenancePreserved).toBe(true);
    });

    it("preserves continuity for a rejected verification", () => {
      const verifier =
        new DefaultRealityProofVerificationContinuityVerifier();

      const result = verifier.verify({
        original: {
          verificationId: "verification-rejected",
          proofFingerprint: "sha256:def456",
          state: "REJECTED",
          verifiedAt: "2026-08-23T19:18:18.000Z",
          reasons: ["PROOF_FINGERPRINT_MISMATCH"],
        },
        rehydrated: {
          verificationId: "verification-rejected",
          proofFingerprint: "sha256:def456",
          state: "REJECTED",
          verifiedAt: "2026-08-23T19:18:18.000Z",
          reasons: ["PROOF_FINGERPRINT_MISMATCH"],
        },
      });

      expect(result.continuous).toBe(true);
      expect(result.statePreserved).toBe(true);
    });

    it("rejects broken verification continuity", () => {
      const verifier =
        new DefaultRealityProofVerificationContinuityVerifier();

      const result = verifier.verify({
        original: {
          verificationId: "verification-012",
          proofFingerprint: "sha256:abc123",
          state: "VERIFIED",
          verifiedAt: "2026-08-23T19:18:18.000Z",
          reasons: ["PROOF_INTEGRITY_VALID"],
        },
        rehydrated: {
          verificationId: "verification-012",
          proofFingerprint: "sha256:TAMPERED",
          state: "VERIFIED",
          verifiedAt: "2026-08-23T19:18:18.000Z",
          reasons: ["PROOF_INTEGRITY_VALID"],
        },
      });

      expect(result.continuous).toBe(false);
      expect(result.identityPreserved).toBe(true);
      expect(result.fingerprintPreserved).toBe(false);
    });
  },
);

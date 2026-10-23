import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationHistoryIntegrityContinuityVerifier,
} from "./RealityProofVerificationHistoryIntegrityContinuityVerifier.js";

describe(
  "DefaultRealityProofVerificationHistoryIntegrityContinuityVerifier",
  () => {
    const verifier =
      new DefaultRealityProofVerificationHistoryIntegrityContinuityVerifier();

    const original = {
      kind:
        "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_PERSISTED" as const,
      valid: true,
      historyLength: 2,
      identitiesUnique: true,
      orderingValid: true,
      verificationStatesConsistent: true,
      proofFingerprintsConsistent: true,
      observations: [
        "VERIFICATION_IDENTITIES_UNIQUE",
        "VERIFICATION_HISTORY_ORDER_VALID",
      ],
    };

    it("proves continuity after history integrity rehydration", () => {
      const result = verifier.verify({
        original,
        rehydrated: { ...original, observations: [...original.observations] },
      });

      expect(result.continuous).toBe(true);
      expect(result.validityPreserved).toBe(true);
      expect(result.historyLengthPreserved).toBe(true);
      expect(result.identityIntegrityPreserved).toBe(true);
      expect(result.orderingIntegrityPreserved).toBe(true);
      expect(result.stateIntegrityPreserved).toBe(true);
      expect(result.fingerprintIntegrityPreserved).toBe(true);
    });

    it("preserves continuity for an invalid integrity state", () => {
      const rejected = {
        ...original,
        valid: false,
        identitiesUnique: false,
      };

      const result = verifier.verify({
        original: rejected,
        rehydrated: { ...rejected },
      });

      expect(result.continuous).toBe(true);
      expect(result.validityPreserved).toBe(true);
      expect(result.identityIntegrityPreserved).toBe(true);
    });

    it("rejects broken history integrity continuity", () => {
      const result = verifier.verify({
        original,
        rehydrated: {
          ...original,
          historyLength: 3,
        },
      });

      expect(result.continuous).toBe(false);
      expect(result.historyLengthPreserved).toBe(false);
      expect(result.observations).toContain(
        "HISTORY_LENGTH_BROKEN",
      );
    });
  },
);

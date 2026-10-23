import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationHistoryIntegrityRehydrator,
} from "./RealityProofVerificationHistoryIntegrityRehydrator.js";

describe(
  "DefaultRealityProofVerificationHistoryIntegrityRehydrator",
  () => {
    const rehydrator =
      new DefaultRealityProofVerificationHistoryIntegrityRehydrator();

    const validRecord = {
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
        "VERIFICATION_STATES_CONSISTENT",
        "PROOF_FINGERPRINTS_CONSISTENT",
      ],
    };

    it("rehydrates a persisted valid history integrity record", () => {
      const result = rehydrator.rehydrate(
        JSON.stringify(validRecord),
      );

      expect(result).toEqual(validRecord);
    });

    it("preserves an invalid integrity state during rehydration", () => {
      const rejectedRecord = {
        ...validRecord,
        valid: false,
        identitiesUnique: false,
        observations: [
          "VERIFICATION_IDENTITIES_DUPLICATED",
        ],
      };

      const result = rehydrator.rehydrate(
        JSON.stringify(rejectedRecord),
      );

      expect(result.valid).toBe(false);
      expect(result.identitiesUnique).toBe(false);
      expect(result.observations).toEqual([
        "VERIFICATION_IDENTITIES_DUPLICATED",
      ]);
    });

    it("rejects malformed or incompatible records", () => {
      expect(() =>
        rehydrator.rehydrate("{broken"),
      ).toThrow(
        "REALITY_PROOF_HISTORY_INTEGRITY_REHYDRATION_MALFORMED",
      );

      expect(() =>
        rehydrator.rehydrate(
          JSON.stringify({
            kind: "UNKNOWN",
            valid: true,
          }),
        ),
      ).toThrow(
        "REALITY_PROOF_HISTORY_INTEGRITY_REHYDRATION_INVALID",
      );
    });
  },
);

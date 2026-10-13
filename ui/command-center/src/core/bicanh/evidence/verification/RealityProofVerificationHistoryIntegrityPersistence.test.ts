import { describe, expect, it } from "vitest";

import {
  JsonRealityProofVerificationHistoryIntegrityPersistence,
} from "./JsonRealityProofVerificationHistoryIntegrityPersistence.js";

describe(
  "JsonRealityProofVerificationHistoryIntegrityPersistence",
  () => {
    const persistence =
      new JsonRealityProofVerificationHistoryIntegrityPersistence();

    const validResult = {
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

    it("persists a valid history integrity result", () => {
      const serialized = persistence.serialize(validResult);

      expect(typeof serialized).toBe("string");

      const recovered = persistence.deserialize(serialized);

      expect(recovered).toEqual(validResult);
    });

    it("preserves an invalid integrity result after recovery", () => {
      const invalidResult = {
        ...validResult,
        valid: false,
        identitiesUnique: false,
        observations: [
          "VERIFICATION_IDENTITIES_DUPLICATED",
        ],
      };

      const recovered = persistence.deserialize(
        persistence.serialize(invalidResult),
      );

      expect(recovered.valid).toBe(false);
      expect(recovered.identitiesUnique).toBe(false);
      expect(recovered.observations).toEqual([
        "VERIFICATION_IDENTITIES_DUPLICATED",
      ]);
    });

    it("rejects malformed persisted integrity records", () => {
      expect(() =>
        persistence.deserialize("{broken-json"),
      ).toThrow(
        "REALITY_PROOF_HISTORY_INTEGRITY_MALFORMED_JSON",
      );

      expect(() =>
        persistence.deserialize(
          JSON.stringify({
            kind: "UNKNOWN",
            valid: true,
          }),
        ),
      ).toThrow(
        "REALITY_PROOF_HISTORY_INTEGRITY_INCOMPATIBLE_RECORD",
      );
    });
  },
);

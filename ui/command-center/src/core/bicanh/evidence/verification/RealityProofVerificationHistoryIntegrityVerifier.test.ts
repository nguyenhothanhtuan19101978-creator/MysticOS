import { describe, expect, it } from "vitest";

import {
  DefaultRealityProofVerificationHistoryIntegrityVerifier,
} from "./RealityProofVerificationHistoryIntegrityVerifier.js";

describe("DefaultRealityProofVerificationHistoryIntegrityVerifier", () => {
  const verifier =
    new DefaultRealityProofVerificationHistoryIntegrityVerifier();

  const validHistory = [
    {
      identity: "proof-001",
      state: "VERIFIED" as const,
      proofFingerprint: "sha256-001",
      verifiedAt: "2026-08-23T19:00:00.000Z",
    },
    {
      identity: "proof-002",
      state: "REJECTED" as const,
      proofFingerprint: "sha256-002",
      verifiedAt: "2026-08-23T19:01:00.000Z",
    },
  ];

  it("accepts a structurally valid verification history", () => {
    const result = verifier.verify({
      history: validHistory,
    });

    expect(result.valid).toBe(true);
    expect(result.historyLength).toBe(2);
    expect(result.identitiesUnique).toBe(true);
    expect(result.orderingValid).toBe(true);
    expect(result.verificationStatesConsistent).toBe(true);
    expect(result.proofFingerprintsConsistent).toBe(true);
  });

  it("rejects a history containing duplicate verification identities", () => {
    const result = verifier.verify({
      history: [
        ...validHistory,
        {
          ...validHistory[0],
          verifiedAt: "2026-08-23T19:02:00.000Z",
        },
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.identitiesUnique).toBe(false);
    expect(result.observations).toContain(
      "VERIFICATION_IDENTITIES_DUPLICATED",
    );
  });

  it("rejects a history with broken verification continuity", () => {
    const result = verifier.verify({
      history: [
        validHistory[1],
        validHistory[0],
      ],
    });

    expect(result.valid).toBe(false);
    expect(result.orderingValid).toBe(false);
    expect(result.observations).toContain(
      "VERIFICATION_HISTORY_ORDER_INVALID",
    );
  });
});

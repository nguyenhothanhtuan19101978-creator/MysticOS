import type {
  RealityProofVerificationHistoryIntegrityPersistenceRecord,
} from "./RealityProofVerificationHistoryIntegrityPersistenceContract.js";

import type {
  RealityProofVerificationHistoryIntegrityRehydrator,
} from "./RealityProofVerificationHistoryIntegrityRehydrationContract.js";

const KIND =
  "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_PERSISTED";

function isValidRecord(
  value: unknown,
): value is RealityProofVerificationHistoryIntegrityPersistenceRecord {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    record.kind === KIND &&
    typeof record.valid === "boolean" &&
    typeof record.historyLength === "number" &&
    record.historyLength >= 0 &&
    typeof record.identitiesUnique === "boolean" &&
    typeof record.orderingValid === "boolean" &&
    typeof record.verificationStatesConsistent === "boolean" &&
    typeof record.proofFingerprintsConsistent === "boolean" &&
    Array.isArray(record.observations) &&
    record.observations.every(
      (observation) => typeof observation === "string",
    )
  );
}

export class DefaultRealityProofVerificationHistoryIntegrityRehydrator
  implements RealityProofVerificationHistoryIntegrityRehydrator
{
  rehydrate(
    input: string,
  ): RealityProofVerificationHistoryIntegrityPersistenceRecord {
    let parsed: unknown;

    try {
      parsed = JSON.parse(input);
    } catch {
      throw new Error(
        "REALITY_PROOF_HISTORY_INTEGRITY_REHYDRATION_MALFORMED",
      );
    }

    if (!isValidRecord(parsed)) {
      throw new Error(
        "REALITY_PROOF_HISTORY_INTEGRITY_REHYDRATION_INVALID",
      );
    }

    return {
      kind: KIND,
      valid: parsed.valid,
      historyLength: parsed.historyLength,
      identitiesUnique: parsed.identitiesUnique,
      orderingValid: parsed.orderingValid,
      verificationStatesConsistent:
        parsed.verificationStatesConsistent,
      proofFingerprintsConsistent:
        parsed.proofFingerprintsConsistent,
      observations: [...parsed.observations],
    };
  }
}

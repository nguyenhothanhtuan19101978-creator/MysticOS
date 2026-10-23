import type {
  RealityProofVerificationHistoryIntegrityPersistence,
  RealityProofVerificationHistoryIntegrityPersistenceRecord,
} from "./RealityProofVerificationHistoryIntegrityPersistenceContract.js";

const KIND =
  "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_PERSISTED";

function isRecord(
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

export class JsonRealityProofVerificationHistoryIntegrityPersistence
  implements RealityProofVerificationHistoryIntegrityPersistence
{
  serialize(
    result: RealityProofVerificationHistoryIntegrityPersistenceRecord,
  ): string {
    if (!isRecord(result)) {
      throw new Error(
        "REALITY_PROOF_HISTORY_INTEGRITY_INVALID_RECORD",
      );
    }

    return JSON.stringify(result);
  }

  deserialize(
    serialized: string,
  ): RealityProofVerificationHistoryIntegrityPersistenceRecord {
    let parsed: unknown;

    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error(
        "REALITY_PROOF_HISTORY_INTEGRITY_MALFORMED_JSON",
      );
    }

    if (!isRecord(parsed)) {
      throw new Error(
        "REALITY_PROOF_HISTORY_INTEGRITY_INCOMPATIBLE_RECORD",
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

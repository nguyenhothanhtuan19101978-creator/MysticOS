import type {
  RealityProofVerificationHistoryIntegrityContinuityInput,
  RealityProofVerificationHistoryIntegrityContinuityResult,
  RealityProofVerificationHistoryIntegrityContinuityVerifier,
} from "./RealityProofVerificationHistoryIntegrityContinuityContract.js";

export class DefaultRealityProofVerificationHistoryIntegrityContinuityVerifier
  implements RealityProofVerificationHistoryIntegrityContinuityVerifier
{
  verify(
    input: RealityProofVerificationHistoryIntegrityContinuityInput,
  ): RealityProofVerificationHistoryIntegrityContinuityResult {
    const original = input.original;
    const rehydrated = input.rehydrated;

    const validityPreserved =
      original.valid === rehydrated.valid;

    const historyLengthPreserved =
      original.historyLength === rehydrated.historyLength;

    const identityIntegrityPreserved =
      original.identitiesUnique === rehydrated.identitiesUnique;

    const orderingIntegrityPreserved =
      original.orderingValid === rehydrated.orderingValid;

    const stateIntegrityPreserved =
      original.verificationStatesConsistent ===
      rehydrated.verificationStatesConsistent;

    const fingerprintIntegrityPreserved =
      original.proofFingerprintsConsistent ===
      rehydrated.proofFingerprintsConsistent;

    const observations: string[] = [];

    observations.push(
      validityPreserved
        ? "INTEGRITY_VALIDITY_PRESERVED"
        : "INTEGRITY_VALIDITY_BROKEN",
    );

    observations.push(
      historyLengthPreserved
        ? "HISTORY_LENGTH_PRESERVED"
        : "HISTORY_LENGTH_BROKEN",
    );

    observations.push(
      identityIntegrityPreserved
        ? "IDENTITY_INTEGRITY_PRESERVED"
        : "IDENTITY_INTEGRITY_BROKEN",
    );

    observations.push(
      orderingIntegrityPreserved
        ? "ORDERING_INTEGRITY_PRESERVED"
        : "ORDERING_INTEGRITY_BROKEN",
    );

    observations.push(
      stateIntegrityPreserved
        ? "STATE_INTEGRITY_PRESERVED"
        : "STATE_INTEGRITY_BROKEN",
    );

    observations.push(
      fingerprintIntegrityPreserved
        ? "FINGERPRINT_INTEGRITY_PRESERVED"
        : "FINGERPRINT_INTEGRITY_BROKEN",
    );

    return {
      kind:
        "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY_CONTINUITY",
      continuous:
        validityPreserved &&
        historyLengthPreserved &&
        identityIntegrityPreserved &&
        orderingIntegrityPreserved &&
        stateIntegrityPreserved &&
        fingerprintIntegrityPreserved,
      validityPreserved,
      historyLength:
  original.historyLength,
      historyLengthPreserved,
      identityIntegrityPreserved,
      orderingIntegrityPreserved,
      stateIntegrityPreserved,
      fingerprintIntegrityPreserved,
      observations,
    };
  }
}

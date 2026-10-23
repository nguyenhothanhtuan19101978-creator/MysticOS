import type {
  RealityProofVerificationHistoryIntegrityInput,
  RealityProofVerificationHistoryIntegrityResult,
  RealityProofVerificationHistoryIntegrityVerifier,
} from "./RealityProofVerificationHistoryIntegrityContract.js";

export class DefaultRealityProofVerificationHistoryIntegrityVerifier
  implements RealityProofVerificationHistoryIntegrityVerifier
{
  verify(
    input: RealityProofVerificationHistoryIntegrityInput,
  ): RealityProofVerificationHistoryIntegrityResult {
    const history = input.history;

    const identities = history.map((entry) => entry.identity);

    const identitiesUnique =
      new Set(identities).size === identities.length;

    const orderingValid = history.every((entry, index) => {
      if (index === 0) {
        return true;
      }

      return (
        history[index - 1].verifiedAt <= entry.verifiedAt
      );
    });

    const verificationStatesConsistent = history.every(
      (entry) =>
        entry.state === "VERIFIED" ||
        entry.state === "REJECTED",
    );

    const proofFingerprintsConsistent = history.every(
      (entry) =>
        typeof entry.proofFingerprint === "string" &&
        entry.proofFingerprint.length > 0,
    );

    const observations: string[] = [];

    observations.push(
      identitiesUnique
        ? "VERIFICATION_IDENTITIES_UNIQUE"
        : "VERIFICATION_IDENTITIES_DUPLICATED",
    );

    observations.push(
      orderingValid
        ? "VERIFICATION_HISTORY_ORDER_VALID"
        : "VERIFICATION_HISTORY_ORDER_INVALID",
    );

    observations.push(
      verificationStatesConsistent
        ? "VERIFICATION_STATES_CONSISTENT"
        : "VERIFICATION_STATES_INCONSISTENT",
    );

    observations.push(
      proofFingerprintsConsistent
        ? "PROOF_FINGERPRINTS_CONSISTENT"
        : "PROOF_FINGERPRINTS_INCONSISTENT",
    );

    return {
      kind: "REALITY_PROOF_VERIFICATION_HISTORY_INTEGRITY",
      valid:
        identitiesUnique &&
        orderingValid &&
        verificationStatesConsistent &&
        proofFingerprintsConsistent,
      historyLength: history.length,
      identitiesUnique,
      orderingValid,
      verificationStatesConsistent,
      proofFingerprintsConsistent,
      observations,
    };
  }
}

import type {
  RealityProofVerificationContinuity,
  RealityProofVerificationContinuityInput,
  RealityProofVerificationContinuityVerifier,
} from "./RealityProofVerificationContinuityContract.js";

export class DefaultRealityProofVerificationContinuityVerifier
  implements RealityProofVerificationContinuityVerifier
{
  verify(
    input: RealityProofVerificationContinuityInput,
  ): RealityProofVerificationContinuity {
    const identityPreserved =
      input.original.verificationId ===
      input.rehydrated.verificationId;

    const fingerprintPreserved =
      input.original.proofFingerprint ===
      input.rehydrated.proofFingerprint;

    const statePreserved =
      input.original.state ===
      input.rehydrated.state;

    const provenancePreserved =
      input.original.verifiedAt ===
        input.rehydrated.verifiedAt &&
      JSON.stringify(input.original.reasons) ===
        JSON.stringify(input.rehydrated.reasons);

    const continuous =
      identityPreserved &&
      fingerprintPreserved &&
      statePreserved &&
      provenancePreserved;

    const reasons: string[] = [];

    reasons.push(
      identityPreserved
        ? "VERIFICATION_ID_PRESERVED"
        : "VERIFICATION_ID_MISMATCH",
    );

    reasons.push(
      fingerprintPreserved
        ? "PROOF_FINGERPRINT_PRESERVED"
        : "PROOF_FINGERPRINT_MISMATCH",
    );

    reasons.push(
      statePreserved
        ? "VERIFICATION_STATE_PRESERVED"
        : "VERIFICATION_STATE_MISMATCH",
    );

    reasons.push(
      provenancePreserved
        ? "VERIFICATION_PROVENANCE_PRESERVED"
        : "VERIFICATION_PROVENANCE_MISMATCH",
    );

    return {
      kind: "REALITY_PROOF_VERIFICATION_CONTINUITY",
      continuous,
      identityPreserved,
      fingerprintPreserved,
      statePreserved,
      provenancePreserved,
      reasons,
    };
  }
}

import type {
  DurableRealityProofVerification,
  DurableRealityProofVerificationBuilder,
} from "./DurableRealityProofVerificationContract.js";

export class DefaultDurableRealityProofVerificationBuilder
  implements DurableRealityProofVerificationBuilder
{
  build(
    result: {
      readonly verified: boolean;
      readonly integrityValid: boolean;
      readonly proofValid: boolean;
      readonly fingerprint: string;
      readonly targetUrlValid: boolean;
      readonly expectedFingerprint: string;
      readonly reasons: readonly string[];
    },
    verifiedAt = new Date().toISOString(),
  ): DurableRealityProofVerification {
    return {
      kind: "DURABLE_REALITY_PROOF_VERIFICATION",
      verified: result.verified,
      integrityValid: result.integrityValid,
      proofValid: result.proofValid,
      fingerprint: result.fingerprint,
      targetUrlValid: result.targetUrlValid,
      expectedFingerprint: result.expectedFingerprint,
      verifiedAt,
      reasons: [...result.reasons],
    };
  }
}

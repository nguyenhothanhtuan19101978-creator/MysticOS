import type {
  RealityProofVerificationRehydrationInput,
  RehydratedRealityProofVerification,
  RealityProofVerificationRehydrator,
} from "./RealityProofVerificationRehydrationContract.js";

interface SerializedVerificationRecord {
  readonly kind: string;
  readonly verificationId: string;
  readonly proofFingerprint: string;
  readonly state: "VERIFIED" | "REJECTED";
  readonly verifiedAt: string;
  readonly reasons: readonly string[];
}

function isCompatibleRecord(
  value: unknown,
): value is SerializedVerificationRecord {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    record.kind === "REALITY_PROOF_VERIFICATION" &&
    typeof record.verificationId === "string" &&
    typeof record.proofFingerprint === "string" &&
    (record.state === "VERIFIED" || record.state === "REJECTED") &&
    typeof record.verifiedAt === "string" &&
    Array.isArray(record.reasons) &&
    record.reasons.every(
      (reason) => typeof reason === "string",
    )
  );
}

export class DefaultRealityProofVerificationRehydrator
  implements RealityProofVerificationRehydrator
{
  rehydrate(
    input: RealityProofVerificationRehydrationInput,
  ): RehydratedRealityProofVerification {
    let parsed: unknown;

    try {
      parsed = JSON.parse(input.serialized);
    } catch {
      throw new Error(
        "REALITY_PROOF_VERIFICATION_REHYDRATION_INVALID_JSON",
      );
    }

    if (!isCompatibleRecord(parsed)) {
      throw new Error(
        "REALITY_PROOF_VERIFICATION_REHYDRATION_INCOMPATIBLE_RECORD",
      );
    }

    return {
      kind: "REALITY_PROOF_VERIFICATION_REHYDRATED",
      verificationId: parsed.verificationId,
      proofFingerprint: parsed.proofFingerprint,
      state: parsed.state,
      verifiedAt: parsed.verifiedAt,
      reasons: [...parsed.reasons],
    };
  }
}

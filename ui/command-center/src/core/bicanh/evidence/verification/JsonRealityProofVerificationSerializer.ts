
import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract.js";

import type {
  RealityProofVerificationSerializer,
} from "./RealityProofVerificationSerializationContract.js";

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export class JsonRealityProofVerificationSerializer
  implements RealityProofVerificationSerializer
{
  serialize(
    record: DurableRealityProofVerification,
  ): string {
    return JSON.stringify(record);
  }

  recover(
    serialized: string,
  ): DurableRealityProofVerification {
    let parsed: unknown;

    try {
      parsed = JSON.parse(serialized);
    } catch {
      throw new Error(
        "INVALID_REALITY_PROOF_VERIFICATION_JSON",
      );
    }

    if (!isRecord(parsed)) {
      throw new Error(
        "INVALID_REALITY_PROOF_VERIFICATION_RECORD",
      );
    }

    if (
      parsed.kind !==
      "DURABLE_REALITY_PROOF_VERIFICATION"
    ) {
      throw new Error(
        "INCOMPATIBLE_REALITY_PROOF_VERIFICATION_KIND",
      );
    }

    if (typeof parsed.verified !== "boolean") {
      throw new Error(
        "INVALID_REALITY_PROOF_VERIFICATION_STATUS",
      );
    }

    if (typeof parsed.integrityValid !== "boolean") {
      throw new Error(
        "INVALID_REALITY_PROOF_INTEGRITY_STATUS",
      );
    }

    if (typeof parsed.proofValid !== "boolean") {
      throw new Error(
        "INVALID_REALITY_PROOF_VALIDITY_STATUS",
      );
    }

    if (typeof parsed.targetUrlValid !== "boolean") {
      throw new Error(
        "INVALID_REALITY_PROOF_TARGET_URL_STATUS",
      );
    }

    if (typeof parsed.fingerprint !== "string") {
      throw new Error(
        "INVALID_REALITY_PROOF_FINGERPRINT",
      );
    }

    if (
      typeof parsed.expectedFingerprint !== "string"
    ) {
      throw new Error(
        "INVALID_REALITY_PROOF_EXPECTED_FINGERPRINT",
      );
    }

    if (typeof parsed.verifiedAt !== "string") {
      throw new Error(
        "INVALID_REALITY_PROOF_VERIFIED_AT",
      );
    }

    if (
      !Array.isArray(parsed.reasons) ||
      !parsed.reasons.every(
        (reason) => typeof reason === "string",
      )
    ) {
      throw new Error(
        "INVALID_REALITY_PROOF_REASONS",
      );
    }

    return {
      kind: "DURABLE_REALITY_PROOF_VERIFICATION",
      verified: parsed.verified,
      integrityValid: parsed.integrityValid,
      proofValid: parsed.proofValid,
      targetUrlValid: parsed.targetUrlValid,
      fingerprint: parsed.fingerprint,
      expectedFingerprint: parsed.expectedFingerprint,
      verifiedAt: parsed.verifiedAt,
      reasons: [...parsed.reasons],
    };
  }
}
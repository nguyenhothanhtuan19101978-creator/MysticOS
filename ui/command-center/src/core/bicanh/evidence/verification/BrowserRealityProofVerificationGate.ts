import { createHash } from "node:crypto";

import type {
  BrowserRealityProofVerificationGate,
  BrowserRealityProofVerificationInput,
  BrowserRealityProofVerificationResult,
} from "./BrowserRealityProofVerificationContract";

function canonicalize(value: unknown): string {
  return JSON.stringify(value);
}

function fingerprint(value: unknown): string {
  return createHash("sha256")
    .update(canonicalize(value), "utf8")
    .digest("hex");
}

function isProofArtifact(value: unknown): boolean {
  if (!value || typeof value !== "object") {
    return false;
  }

  const artifact = value as Record<string, unknown>;

  return (
    artifact.kind === "BROWSER_REALITY_PROOF_ARTIFACT" &&
    artifact.valid === true
  );
}

export class DefaultBrowserRealityProofVerificationGate
  implements BrowserRealityProofVerificationGate
{
  verify(
    input: BrowserRealityProofVerificationInput,
  ): BrowserRealityProofVerificationResult {
    const actualFingerprint = fingerprint(input.artifact);

    const integrityValid =
      actualFingerprint === input.expectedFingerprint;

    const proofValid = isProofArtifact(input.artifact);

    const verified = integrityValid && proofValid;

    const reasons: string[] = [];

    if (integrityValid) {
      reasons.push("INTEGRITY_VALID");
    } else {
      reasons.push("INTEGRITY_INVALID");
    }

    if (proofValid) {
      reasons.push("PROOF_VALID");
    } else {
      reasons.push("PROOF_INVALID");
    }

    if (verified) {
      reasons.push("REALITY_PROOF_VERIFIED");
    } else {
      reasons.push("REALITY_PROOF_REJECTED");
    }

    return {
      kind: "BROWSER_REALITY_PROOF_VERIFICATION",
      verified,
      integrityValid,
      proofValid,
      fingerprint: actualFingerprint,
      expectedFingerprint: input.expectedFingerprint,
      reasons,
    };
  }
}

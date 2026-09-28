import type {
  BrowserRealityProofVerificationGate,
  BrowserRealityProofVerificationInput,
  BrowserRealityProofVerificationResult,
} from "./BrowserRealityProofVerificationContract";

import { Sha256BrowserRealityProofFingerprint } from "../fingerprint/Sha256BrowserRealityProofFingerprint";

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
  private readonly fingerprintAuthority =
    new Sha256BrowserRealityProofFingerprint();

  verify(
    input: BrowserRealityProofVerificationInput,
  ): BrowserRealityProofVerificationResult {
    const actualFingerprint =
      this.fingerprintAuthority.fingerprint(
        input.artifact as Parameters<
          Sha256BrowserRealityProofFingerprint["fingerprint"]
        >[0],
      );

    const integrityValid =
      actualFingerprint.fingerprint ===
      input.expectedFingerprint;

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
      fingerprint: actualFingerprint.fingerprint,
      expectedFingerprint: input.expectedFingerprint,
      reasons,
    };
  }
}

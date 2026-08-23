import { createHash } from "node:crypto";

import type {
  BrowserRealityProofArtifact,
} from "../artifact/BrowserRealityProofArtifactContract";

import type {
  BrowserRealityProofIntegrity,
  BrowserRealityProofIntegrityVerifier,
} from "./BrowserRealityProofIntegrityContract";

function canonicalize(
  artifact: BrowserRealityProofArtifact,
): string {
  return JSON.stringify({
    kind: artifact.kind,
    version: artifact.version,
    proofId: artifact.proofId,
    valid: artifact.valid,
    source: artifact.source,
    url: artifact.url,
    title: artifact.title,
    capturedAt: artifact.capturedAt,
    viewport: artifact.viewport,
    realityState: artifact.realityState,
    confidence: artifact.confidence,
    signals: artifact.signals,
    proof: artifact.proof,
  });
}

export class Sha256BrowserRealityProofIntegrityVerifier
  implements BrowserRealityProofIntegrityVerifier
{
  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofIntegrity {
    const fingerprint = createHash("sha256")
      .update(canonicalize(artifact), "utf8")
      .digest("hex");

    return {
      algorithm: "SHA-256",
      fingerprint,
    };
  }

  verify(
    artifact: BrowserRealityProofArtifact,
    integrity: BrowserRealityProofIntegrity,
  ): boolean {
    if (integrity.algorithm !== "SHA-256") {
      return false;
    }

    const current =
      this.fingerprint(artifact);

    return current.fingerprint ===
      integrity.fingerprint;
  }
}
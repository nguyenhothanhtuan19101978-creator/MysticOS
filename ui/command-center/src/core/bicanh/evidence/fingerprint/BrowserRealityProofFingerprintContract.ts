import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";

export interface BrowserRealityProofFingerprint {
  readonly algorithm: "SHA-256";
  readonly fingerprint: string;
}

export interface BrowserRealityProofFingerprintAuthority {
  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofFingerprint;
}

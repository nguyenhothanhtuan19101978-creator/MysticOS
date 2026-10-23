import type {
  BrowserRealityProofArtifact,
} from "../artifact/BrowserRealityProofArtifactContract.js";

export interface BrowserRealityProofIntegrity {
  readonly algorithm: "SHA-256";
  readonly fingerprint: string;
}

export interface BrowserRealityProofIntegrityVerifier {
  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofIntegrity;

  verify(
    artifact: BrowserRealityProofArtifact,
    integrity: BrowserRealityProofIntegrity,
  ): boolean;
}
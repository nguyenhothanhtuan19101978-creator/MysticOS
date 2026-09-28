import type {
  BrowserRealityProofArtifact,
} from "../artifact/BrowserRealityProofArtifactContract";

import type {
  BrowserRealityProofIntegrity,
  BrowserRealityProofIntegrityVerifier,
} from "./BrowserRealityProofIntegrityContract";

import { Sha256BrowserRealityProofFingerprint } from "../fingerprint/Sha256BrowserRealityProofFingerprint";

export class Sha256BrowserRealityProofIntegrityVerifier
  implements BrowserRealityProofIntegrityVerifier
{
  private readonly fingerprintAuthority =
    new Sha256BrowserRealityProofFingerprint();

  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofIntegrity {
    const result =
      this.fingerprintAuthority.fingerprint(artifact);

    return {
      algorithm: result.algorithm,
      fingerprint: result.fingerprint,
    };
  }

  verify(
    artifact: BrowserRealityProofArtifact,
    integrity: BrowserRealityProofIntegrity,
  ): boolean {
    if (integrity.algorithm !== "SHA-256") {
      return false;
    }

    const current = this.fingerprintAuthority.fingerprint(
      artifact,
    );

    return current.fingerprint === integrity.fingerprint;
  }
}

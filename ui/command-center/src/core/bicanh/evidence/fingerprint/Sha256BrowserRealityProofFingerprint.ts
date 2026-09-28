import { createHash } from "node:crypto";

import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract";
import type {
  BrowserRealityProofFingerprint,
  BrowserRealityProofFingerprintAuthority,
} from "./BrowserRealityProofFingerprintContract";

export class Sha256BrowserRealityProofFingerprint
  implements BrowserRealityProofFingerprintAuthority
{
  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofFingerprint {
    const fingerprint = createHash("sha256")
      .update(JSON.stringify(artifact), "utf8")
      .digest("hex");

    return {
      algorithm: "SHA-256",
      fingerprint,
    };
  }
}

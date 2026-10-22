import { createHash } from "node:crypto";

import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type {
  BrowserRealityProofFingerprint,
  BrowserRealityProofFingerprintAuthority,
} from "./BrowserRealityProofFingerprintContract.js";

export class Sha256BrowserRealityProofFingerprint implements BrowserRealityProofFingerprintAuthority {
  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofFingerprint {
    return this.createFingerprint(artifact);
  }

  fingerprintPayload(
    artifact: Readonly<Record<string, unknown>>,
  ): BrowserRealityProofFingerprint {
    return this.createFingerprint(artifact);
  }

  private createFingerprint(payload: unknown): BrowserRealityProofFingerprint {
    const serialized = JSON.stringify(payload);

    if (typeof serialized !== "string") {
      throw new TypeError("Artifact cannot be serialized for fingerprinting.");
    }

    const fingerprint = createHash("sha256")
      .update(serialized, "utf8")
      .digest("hex");

    return {
      algorithm: "SHA-256",
      fingerprint,
    };
  }
}

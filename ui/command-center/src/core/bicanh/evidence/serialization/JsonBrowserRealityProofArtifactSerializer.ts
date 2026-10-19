import type {
  BrowserRealityProofArtifact,
} from "../artifact/BrowserRealityProofArtifactContract.js";

import type {
  BrowserRealityProofArtifactSerializer,
} from "./BrowserRealityProofArtifactSerializerContract.js";

export class JsonBrowserRealityProofArtifactSerializer
  implements BrowserRealityProofArtifactSerializer
{
  serialize(
    artifact: BrowserRealityProofArtifact,
  ): string {
    return JSON.stringify(artifact, null, 2);
  }

  deserialize(
    serialized: string,
  ): BrowserRealityProofArtifact {
    const parsed: unknown = JSON.parse(serialized);

    if (!parsed || typeof parsed !== "object") {
      throw new Error(
        "INVALID_BROWSER_REALITY_PROOF_ARTIFACT",
      );
    }

    const artifact =
      parsed as Partial<BrowserRealityProofArtifact>;

    if (
      artifact.kind !==
      "BROWSER_REALITY_PROOF_ARTIFACT"
    ) {
      throw new Error(
        "INVALID_BROWSER_REALITY_PROOF_ARTIFACT_KIND",
      );
    }

    if (artifact.version !== "1.0") {
      throw new Error(
        "UNSUPPORTED_BROWSER_REALITY_PROOF_ARTIFACT_VERSION",
      );
    }

    if (
      typeof artifact.proofId !== "string" ||
      typeof artifact.url !== "string" ||
      typeof artifact.title !== "string" ||
      typeof artifact.capturedAt !== "string"
    ) {
      throw new Error(
        "INVALID_BROWSER_REALITY_PROOF_ARTIFACT_METADATA",
      );
    }

    return artifact as BrowserRealityProofArtifact;
  }
}
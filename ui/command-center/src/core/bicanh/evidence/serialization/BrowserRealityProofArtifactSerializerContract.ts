import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";

export interface BrowserRealityProofArtifactSerializer {
  serialize(
    artifact: BrowserRealityProofArtifact,
  ): string;

  deserialize(
    serialized: string,
  ): BrowserRealityProofArtifact;
}
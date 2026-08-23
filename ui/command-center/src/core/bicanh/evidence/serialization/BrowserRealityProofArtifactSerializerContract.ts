import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract";

export interface BrowserRealityProofArtifactSerializer {
  serialize(
    artifact: BrowserRealityProofArtifact,
  ): string;

  deserialize(
    serialized: string,
  ): BrowserRealityProofArtifact;
}
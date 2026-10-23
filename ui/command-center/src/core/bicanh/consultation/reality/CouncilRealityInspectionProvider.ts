import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";

export interface CouncilRealityInspectionProvider {
  inspect(): Promise<BrowserRealityProofArtifact>;
}
import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract";

export interface CouncilRealityInspectionProvider {
  inspect(operationId?: string): Promise<BrowserRealityProofArtifact>;
}
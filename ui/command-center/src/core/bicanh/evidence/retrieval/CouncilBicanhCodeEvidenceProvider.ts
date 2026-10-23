import type {
  CouncilBicanhCodeEvidence,
} from "./CouncilBicanhCodeEvidenceContract.js";

export interface CouncilBicanhCodeEvidenceProvider {
  capture(
    question: string,
  ):
    Promise<CouncilBicanhCodeEvidence>
    | CouncilBicanhCodeEvidence;
}
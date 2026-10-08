import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract";

export interface CouncilBicanhRealityProofVerificationProvider {
  verify(
    resource: string,
  ):
    Promise<DurableRealityProofVerification | null>
    | DurableRealityProofVerification
    | null;
}

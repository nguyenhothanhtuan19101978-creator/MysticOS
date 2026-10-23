import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract.js";

export interface CouncilBicanhRealityProofVerificationProvider {
  verify(
    resource: string,
  ):
    Promise<DurableRealityProofVerification | null>
    | DurableRealityProofVerification
    | null;
}

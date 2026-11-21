import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";

/**
 * Verifies the target configured by the trusted provider.
 *
 * The evidence resource is intentionally not an argument: it may identify a
 * file or other evidence artifact and must never select the Reality Proof
 * target. Implementations obtain the target from trusted server-side config.
 */
export interface CouncilBicanhRealityProofVerificationProvider {
  verify():
    | Promise<DurableRealityProofVerification | null>
    | DurableRealityProofVerification
    | null;
}

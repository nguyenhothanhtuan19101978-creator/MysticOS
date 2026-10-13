import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract.js";

export interface RealityProofVerificationSerializer {
  serialize(
    record: DurableRealityProofVerification,
  ): string;

  recover(
    serialized: string,
  ): DurableRealityProofVerification;
}

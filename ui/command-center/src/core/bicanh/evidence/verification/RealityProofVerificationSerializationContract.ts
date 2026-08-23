import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract";

export interface RealityProofVerificationSerializer {
  serialize(
    record: DurableRealityProofVerification,
  ): string;

  recover(
    serialized: string,
  ): DurableRealityProofVerification;
}

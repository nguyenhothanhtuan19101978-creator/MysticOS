import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract";
import type { RealityProofVerificationHistory } from "./RealityProofVerificationHistoryContract";

export interface RealityProofVerificationLifecycleResult {
  readonly verification: DurableRealityProofVerification;
  readonly history: RealityProofVerificationHistory;
}

export interface RealityProofVerificationLifecycle {
  verify(
    artifact: BrowserRealityProofArtifact,
    expectedFingerprint: string,
    expectedTargetUrl: string,
    additionalReasons?: readonly string[],
  ): RealityProofVerificationLifecycleResult;
}

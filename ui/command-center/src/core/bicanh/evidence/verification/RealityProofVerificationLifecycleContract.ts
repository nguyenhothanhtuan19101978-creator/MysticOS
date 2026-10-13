import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";
import type { RealityProofVerificationHistory } from "./RealityProofVerificationHistoryContract.js";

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


import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";
import type { RealityProofVerificationHistory } from "./RealityProofVerificationHistoryContract.js";
import type { RealityProofAttestationVerificationCapability } from "./RealityProofAttestation.js";

export interface RealityProofVerificationLifecycleResult {
  readonly verification: DurableRealityProofVerification;
  readonly history: RealityProofVerificationHistory;
}

export interface RealityProofVerificationLifecycleOptions {
  readonly additionalReasons?: readonly string[];
  readonly attestationCapability?: RealityProofAttestationVerificationCapability;
}

export interface RealityProofVerificationLifecycle {
  verify(
    artifact: BrowserRealityProofArtifact,
    expectedFingerprint: string,
    expectedTargetUrl: string,
    additionalReasonsOrOptions?:
      | readonly string[]
      | RealityProofVerificationLifecycleOptions,
  ): RealityProofVerificationLifecycleResult;
}
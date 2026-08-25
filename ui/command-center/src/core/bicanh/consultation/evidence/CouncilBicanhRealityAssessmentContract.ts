import type {
  CouncilBicanhRealityAssessment,
} from "./CouncilBicanhRealityAssessmentInvocation";

export interface CouncilBicanhRealityAssessmentRequest {
  readonly requester: string;
  readonly checkpoint: string;
}

export interface CouncilBicanhRealityAssessmentResponse {
  readonly kind:
    "COUNCIL_BICANH_REALITY_ASSESSMENT";

  readonly checkpoint: string;

  readonly assessment:
  CouncilBicanhRealityAssessment["assessment"];

readonly severity:
  CouncilBicanhRealityAssessment["severity"];

  readonly evidence: {
    readonly content: boolean;
    readonly runtime: boolean;
    readonly manifest: boolean;
  };

  readonly finding: string;

  readonly recommendation: string;

  readonly assessedAt: string;
}
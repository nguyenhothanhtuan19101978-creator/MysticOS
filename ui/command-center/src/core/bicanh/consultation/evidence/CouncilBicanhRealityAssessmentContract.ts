export interface CouncilBicanhRealityAssessmentResponse {

  readonly kind:
    "COUNCIL_BICANH_REALITY_ASSESSMENT";


  readonly checkpoint:
    string;


  readonly assessment:
    "OBSERVED"
    | "PARTIAL"
    | "UNAVAILABLE";


  readonly severity:
    "INFO"
    | "WARNING"
    | "CRITICAL";


  readonly evidence: {

    readonly content:
      boolean;

    readonly runtime:
      boolean;

    readonly manifest:
      boolean;

    readonly file:
      boolean;

  };


  readonly finding:
    string;


  readonly recommendation:
    string;


  readonly fileEvidenceContent:
    string | null;


  readonly capturedAt:
    string;

}
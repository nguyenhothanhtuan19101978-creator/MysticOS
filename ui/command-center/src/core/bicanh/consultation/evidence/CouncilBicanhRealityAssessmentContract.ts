export interface CouncilBicanhRealityDiagnostics {

  readonly runtimeRendering:
    boolean;

  readonly runtimeOnline:
    boolean;

  readonly runtimeHealthErrors:
    readonly string[];

  readonly runtimeHealthWarnings:
    readonly string[];

}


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


  readonly diagnostics:
    CouncilBicanhRealityDiagnostics;


  readonly finding:
    string;


  readonly recommendation:
    string;


  readonly fileEvidenceContent:
    string | null;


  readonly capturedAt:
    string;

}
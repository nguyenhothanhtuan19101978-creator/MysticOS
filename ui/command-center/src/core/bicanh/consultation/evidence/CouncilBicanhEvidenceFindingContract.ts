export type CouncilBicanhEvidenceAssessment =
  | "OBSERVED"
  | "PARTIAL"
  | "UNAVAILABLE";


export type CouncilBicanhEvidenceSeverity =
  | "INFO"
  | "WARNING"
  | "CRITICAL";


export interface CouncilBicanhEvidenceFinding {

  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_FINDING";


  readonly checkpoint:
    string;

  /** Stable Council work identity used to deduplicate replayed findings. */
  readonly workId?: string;


  readonly assessment:
    CouncilBicanhEvidenceAssessment;


  readonly severity:
    CouncilBicanhEvidenceSeverity;


  readonly evidenceAvailable:
    boolean;


  readonly contentAvailable:
    boolean;


  readonly runtimeAvailable:
    boolean;


  readonly manifestComplete:
    boolean;


  readonly runtimeSource:
    string;


  readonly runtimeRendering:
    boolean;


  readonly runtimeOnline:
    boolean;


  readonly runtimeHealthErrors:
    readonly string[];


  readonly runtimeHealthWarnings:
    readonly string[];


  readonly fileEvidenceContent:
    string | null;


  readonly capturedAt:
    string;


  readonly finding:
    string;


  readonly recommendation:
    string;

}
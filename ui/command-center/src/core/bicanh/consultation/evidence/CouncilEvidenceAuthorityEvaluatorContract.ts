import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


export type CouncilEvidenceAuthorityState =
  | "AUTHORITATIVE"
  | "INCOMPLETE"
  | "UNAVAILABLE";


export interface CouncilEvidenceAuthorityEvaluation {

  readonly state:
    CouncilEvidenceAuthorityState;

  readonly authoritative:
    boolean;

  readonly complete:
    boolean;

  readonly available:
    boolean;

  readonly reasons:
    readonly string[];

}


export interface CouncilEvidenceAuthorityEvaluator {

  evaluate(
    bundle:
      CouncilBicanhEvidenceBundle | null,
  ):
    CouncilEvidenceAuthorityEvaluation;

}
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


/**
 * Contract-only name.
 *
 * The implementation class is intentionally named
 * CouncilEvidenceAuthorityEvaluator.
 *
 * Keeping these two exported names distinct prevents
 * barrel-export collisions.
 */
export interface CouncilEvidenceAuthorityEvaluatorContract {

  evaluate(
    bundle:
      CouncilBicanhEvidenceBundle | null,
  ):
    CouncilEvidenceAuthorityEvaluation;

}
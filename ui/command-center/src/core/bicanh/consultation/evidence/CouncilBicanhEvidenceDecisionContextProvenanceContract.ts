import type {
  CouncilBicanhEvidenceDecisionContext,
} from "./CouncilBicanhEvidenceDecisionContextContract";


export interface CouncilBicanhEvidenceDecisionContextProvenance {

  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE";


  readonly checkpoint:
    string;
    readonly resource:
    string;

  readonly contextKind:
    CouncilBicanhEvidenceDecisionContext["kind"];


  readonly assessment:
    CouncilBicanhEvidenceDecisionContext["assessment"];


  readonly severity:
    CouncilBicanhEvidenceDecisionContext["severity"];


  readonly decisionReady:
    boolean;


  readonly evidence: {

    readonly content:
      boolean;

    readonly runtime:
      boolean;

    readonly manifest:
      boolean;

    readonly file:
      boolean;

    readonly dashboard:
      boolean;

  };


  readonly sources:
    readonly string[];


  readonly createdAt:
    string;

}
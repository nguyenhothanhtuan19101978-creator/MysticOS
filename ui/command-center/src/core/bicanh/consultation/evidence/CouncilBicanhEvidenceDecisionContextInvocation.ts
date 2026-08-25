import {
  CouncilBicanhRealityAssessmentInvocation,
} from "./CouncilBicanhRealityAssessmentInvocation";


export interface CouncilBicanhEvidenceDecisionContext {


  readonly kind:
    "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT";


  readonly checkpoint:
    string;


  readonly assessment:
    string;


  readonly severity:
    string;


  readonly question:
    string;


  readonly decisionReady:
    boolean;


  readonly createdAt:
    string;

}



export class CouncilBicanhEvidenceDecisionContextInvocation {


  private readonly assessment =
    new CouncilBicanhRealityAssessmentInvocation();



  invoke(
    request:{
      requester:string;
      checkpoint:string;
      question:string;
    },
  ):
    CouncilBicanhEvidenceDecisionContext {



    const reality =
      this.assessment.invoke(
        request,
      );



    return {

      kind:
        "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT",


      checkpoint:
        request.checkpoint,


      assessment:
        reality.assessment,


      severity:
        reality.severity,


      question:
        request.question,


      decisionReady:
        reality.assessment === "OBSERVED",


      createdAt:
        new Date().toISOString(),

    };

  }

}
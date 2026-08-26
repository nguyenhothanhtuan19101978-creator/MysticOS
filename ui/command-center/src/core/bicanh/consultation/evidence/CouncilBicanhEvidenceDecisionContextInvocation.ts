import {
  queryBus,
} from "../../../communication";


import {
  CouncilBicanhRealityAssessmentInvocation,
} from "./CouncilBicanhRealityAssessmentInvocation";


import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";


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

  readonly dashboardSnapshot:
    EvidenceContentSnapshot;

  readonly fileEvidenceContent:
    string | null;

  readonly createdAt:
    string;

}


export class CouncilBicanhEvidenceDecisionContextInvocation {

  private readonly assessment =
    new CouncilBicanhRealityAssessmentInvocation();


  async invoke(
    request: {
      requester: string;
      checkpoint: string;
      question: string;
      resource?: string;
    },
  ):
    Promise<CouncilBicanhEvidenceDecisionContext> {


    const reality =
      await this.assessment.invoke(
        request,
      );


    const dashboardSnapshot =
      queryBus.execute<EvidenceContentSnapshot>({
        name:
          "GET_DASHBOARD_SNAPSHOT",

        payload: {
          requester:
            request.requester,
        },
      });


    if (dashboardSnapshot === null) {

      throw new Error(
        "Council Decision Context requires GET_DASHBOARD_SNAPSHOT",
      );

    }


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

      dashboardSnapshot,

      fileEvidenceContent:
        reality.fileEvidenceContent,

      createdAt:
        new Date().toISOString(),

    };

  }

}
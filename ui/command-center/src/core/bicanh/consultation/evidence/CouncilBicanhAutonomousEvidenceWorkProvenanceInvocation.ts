import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkContract";


import type {
  CouncilBicanhAutonomousEvidenceWorkProvenance,
  CouncilBicanhAutonomousEvidenceWorkProvenanceRequest,
} from "./CouncilBicanhAutonomousEvidenceWorkProvenanceContract";


export class CouncilBicanhAutonomousEvidenceWorkProvenanceInvocation {

  async invoke(
    request:
      CouncilBicanhAutonomousEvidenceWorkProvenanceRequest,
  ):
    Promise<CouncilBicanhAutonomousEvidenceWorkProvenance> {

    const work =
      await queryBus.executeAsync<
        CouncilBicanhAutonomousEvidenceWorkResponse
      >({

        name:
          "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

        payload: {

          workId:
            request.workId,

          objective:
            request.objective,

          requester:
            request.requester,

          checkpoint:
            request.checkpoint,

          question:
            request.question,

          resource:
            request.resource,

          securityContext:
            request.securityContext,

        },

      });


    if (work === null) {

      throw new Error(
        "Council Autonomous Evidence Work Provenance requires Autonomous Evidence Work",
      );

    }


    const sources = [

      "GET_BICANH_AUTONOMOUS_EVIDENCE_WORK",

      "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

      "GET_EVIDENCE_BUNDLE",

      "GET_BICANH_REALITY_ASSESSMENT",

      "GET_EVIDENCE_MANIFEST",

      "GET_CONTENT",

      "GET_RUNTIME",

      "GET_FILE_EVIDENCE",

      "GET_DASHBOARD_SNAPSHOT",

    ];


    return {

      kind:
        "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE",


      workId:
        work.workId,


      objective:
        work.objective,


      checkpoint:
        work.checkpoint,


      requester:
        request.requester,


      question:
        request.question,


      assessment:
        work.assessment,


      severity:
        work.severity,


      decisionReady:
        work.decisionReady,


      evidenceAvailable:
        work.evidenceAvailable,


      sources,


      createdAt:
        new Date().toISOString(),

    };

  }

}

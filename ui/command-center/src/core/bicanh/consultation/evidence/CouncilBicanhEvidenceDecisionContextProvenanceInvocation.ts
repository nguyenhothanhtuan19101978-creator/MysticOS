import {
  queryBus,
} from "../../../communication";


import type {
  CouncilBicanhEvidenceDecisionContext,
} from "./CouncilBicanhEvidenceDecisionContextContract";


import type {
  CouncilBicanhEvidenceDecisionContextProvenance,
} from "./CouncilBicanhEvidenceDecisionContextProvenanceContract";
import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

export interface CouncilBicanhEvidenceDecisionContextProvenanceRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;
    readonly resource?:
    string;
  readonly securityContext:
    SecurityContext;

}


export class CouncilBicanhEvidenceDecisionContextProvenanceInvocation {


  async invoke(
    request:
      CouncilBicanhEvidenceDecisionContextProvenanceRequest,
  ):
    Promise<CouncilBicanhEvidenceDecisionContextProvenance> {


        const context =
      await queryBus.executeAsync<CouncilBicanhEvidenceDecisionContext>({
        name:
          "GET_BICANH_EVIDENCE_DECISION_CONTEXT",

        payload: {

          requester:
            request.requester,

          checkpoint:
            request.checkpoint,
                    resource:
            request.resource,
          question:
            request.question,

          securityContext:
            request.securityContext,

        },

      });


    if (context === null) {

      throw new Error(
        "Council Evidence Decision Context Provenance requires Decision Context",
      );

    }


    const dashboardAvailable =
      context.dashboardSnapshot !== null &&
      context.dashboardSnapshot !== undefined;
        const resource =
      context.resource ??
      request.resource;

    if (!resource) {
      throw new Error(
        "Council Evidence Decision Context Provenance requires an evidence resource",
      );
    }

    const sources = [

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
        "COUNCIL_BICANH_EVIDENCE_DECISION_CONTEXT_PROVENANCE",


      checkpoint:
        context.checkpoint,
            resource,

      contextKind:
        context.kind,


      assessment:
        context.assessment,


      severity:
        context.severity,


      decisionReady:
        context.decisionReady,


      evidence: {

        content:
          true,

        runtime:
          true,

        manifest:
          true,

        file:
          Boolean(
            context.fileEvidenceContent,
          ),

        dashboard:
          dashboardAvailable,

      },


      sources,


      createdAt:
        new Date().toISOString(),

    };

  }

}
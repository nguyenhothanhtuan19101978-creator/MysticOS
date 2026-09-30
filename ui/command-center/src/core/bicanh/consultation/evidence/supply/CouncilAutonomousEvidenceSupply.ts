import {
  CouncilBicanhEvidenceBundleInvocation,
} from "../CouncilBicanhEvidenceBundleInvocation";


import type {
  CouncilAutonomousEvidenceSupplyRequest,
  CouncilAutonomousEvidenceSupplyResponse,
} from "./CouncilAutonomousEvidenceSupplyContract";


export class CouncilAutonomousEvidenceSupply {

  private readonly bundleInvocation =
    new CouncilBicanhEvidenceBundleInvocation();


  async supply(
    request:
      CouncilAutonomousEvidenceSupplyRequest,
  ):
    Promise<CouncilAutonomousEvidenceSupplyResponse> {

    const suppliedAt =
      new Date().toISOString();


    if (
      request.requester.trim().length === 0 ||
      request.checkpoint.trim().length === 0 ||
      request.workId.trim().length === 0 ||
      request.question.trim().length === 0
    ) {

      return {

        kind:
          "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY_RESPONSE",

        source:
          "BICANH",

        capability:
          "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY",

        accepted:
          false,

        availability:
          "UNAVAILABLE",

        grounding:
          "UNGROUNDED",

        workId:
  request.workId,
        question:
          request.question,

        evidence:
          null,

        references: [],

        reason:
          "Invalid autonomous evidence supply request.",

        suppliedAt,

      };

    }


    try {

      const bundle =
        await this.bundleInvocation.invoke({

          requester:
            request.requester,

          checkpoint:
            request.checkpoint,

          resource:
            request.resource,

          securityContext:
            request.securityContext,

        });


      const available =
        bundle.available === true;


      const grounded =
        available &&
        bundle.manifest.complete === true;


      const references = [
        {
          kind:
            "QUERY" as const,

          reference:
            "GET_EVIDENCE_BUNDLE",

          description:
            "Live Council Evidence Bundle supplied by Bí Cảnh.",
        },

        {
          kind:
            "QUERY" as const,

          reference:
            "GET_CONTENT",

          description:
            "Live Bí Cảnh content evidence source.",
        },

        {
          kind:
            "QUERY" as const,

          reference:
            "GET_RUNTIME",

          description:
            "Live Bí Cảnh runtime evidence source.",
        },

        {
          kind:
            "QUERY" as const,

          reference:
            "GET_FILE_EVIDENCE",

          description:
            "Live Bí Cảnh file evidence source.",
        },

      ];


     return {

  kind:
    "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY_RESPONSE",

  source:
    "BICANH",

  capability:
    "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY",

  accepted:
    available &&
    grounded,

  availability:
    available
      ? "AVAILABLE"
      : "UNAVAILABLE",

  grounding:
    grounded
      ? "GROUNDED"
      : "UNGROUNDED",

  workId:
    request.workId,

  question:
    request.question,

  evidence:
    available
      ? bundle
      : null,

  references,

  ...(available
    ? {}
    : {
        reason:
          "Live Council Evidence Bundle is unavailable or incomplete.",
      }),

  suppliedAt,

};
    } catch (error) {
      console.error(
  "=== AUTONOMOUS EVIDENCE SUPPLY FAILURE ===",
  error instanceof Error
    ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      }
    : error,
);

      return {

        kind:
          "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY_RESPONSE",

        source:
          "BICANH",

        capability:
          "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY",

        accepted:
          false,

        availability:
          "UNAVAILABLE",

        grounding:
          "UNGROUNDED",

       workId:
          request.workId,

        question:
          request.question,

        evidence:
          null,

        references: [
          {
            kind:
              "QUERY",

            reference:
              "GET_EVIDENCE_BUNDLE",

            description:
              "Live Council Evidence Bundle acquisition.",
          },
        ],

        reason:
          error instanceof Error
            ? error.message
            : "Autonomous evidence supply failed.",

        suppliedAt,

      };

    }

  }

}


export const councilAutonomousEvidenceSupply =
  new CouncilAutonomousEvidenceSupply();

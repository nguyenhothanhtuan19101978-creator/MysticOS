import { queryBus } from "../../../communication";

import {
  CouncilBicanhConsultationInvocation,
} from "../invocation/CouncilBicanhConsultationInvocation";

import type {
  CouncilBicanhConsultationInvocationRequest,
} from "../invocation/CouncilBicanhConsultationInvocationContract";

import {
  COUNCIL_BICANH_CONSULTATION_QUERY,
} from "./CouncilConsultationChannelContract";

import type {
  CouncilConsultationChannelRequest,
  CouncilConsultationChannelResponse,
} from "./CouncilConsultationChannelContract";

import {
  CouncilBicanhEvidenceRetrievalSurface,
} from "../evidence/CouncilBicanhEvidenceRetrievalSurface";

import {
  securityEnforcementChain,
} from "../../../security";

export class CouncilConsultationChannel {

  private readonly invocation =
    new CouncilBicanhConsultationInvocation();

  private readonly evidenceSurface =
    new CouncilBicanhEvidenceRetrievalSurface();

  register(): void {

    queryBus.registerAsync(
      COUNCIL_BICANH_CONSULTATION_QUERY,
      async (payload) => {

        return this.handle(
          payload as CouncilConsultationChannelRequest,
        );

      },
    );

    queryBus.register(
      "COUNCIL_EVIDENCE_RETRIEVAL",
      (payload) => {

        return this.evidenceSurface.retrieve(
          payload as {
            requester: string;
            query: string;
          },
        );

      },
    );

  }

  async ask(
    request: CouncilConsultationChannelRequest,
  ): Promise<CouncilConsultationChannelResponse> {

    return await this.handle(request);

  }

  private async handle(
    request: CouncilConsultationChannelRequest,
  ): Promise<CouncilConsultationChannelResponse> {

    /*
     * Security context belongs to the request boundary.
     *
     * Do not silently replace it with global state.
     *
     * This is important because a Council consultation may
     * arrive from different runtime surfaces.
     */
    const context =
      request.securityContext;

    const security =
      securityEnforcementChain.enforce({

        context,

        capability:
          "EVIDENCE_READ",

        resource:
          "bicanh.consultation",

      });

    if (!security.allowed) {

      const now =
        new Date().toISOString();

      return {

        channel:
          "COUNCIL_BICANH_CONSULTATION",

        accepted:
          false,

        requester:
          request.requester,

        question:
          request.question,

        security,

        consultation: {

          source:
            "BICANH",

          question:
            request.question,

          answer:
            "",

          grounding: {

            grounded:
              false,

            references:
              [],

            createdAt:
              now,

          },

          references:
            [],

          createdAt:
            now,

        },

        respondedAt:
          now,

      };

    }

    const invocationRequest:
      CouncilBicanhConsultationInvocationRequest = {

      requester:
        request.requester,

      question:
        request.question,

      kind:
        request.kind,

      securityContext:
        context!,

    };

    const result =
      await this.invocation.invoke(
        invocationRequest,
      );

    return {

      channel:
        "COUNCIL_BICANH_CONSULTATION",

      accepted:
        result.invoked,

      requester:
        request.requester,

      question:
        request.question,

      security,

      consultation:
        result.consultation,

      respondedAt:
        new Date().toISOString(),

    };

  }

}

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

export class CouncilConsultationChannel {

  private readonly invocation =
    new CouncilBicanhConsultationInvocation();


  private readonly evidenceSurface =
    new CouncilBicanhEvidenceRetrievalSurface();


  register(): void {

    queryBus.register(
      COUNCIL_BICANH_CONSULTATION_QUERY,
      (payload) => {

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
            requester:string;
            query:string;
          },
        );

      },
    );

  }


  ask(
    request: CouncilConsultationChannelRequest,
  ): CouncilConsultationChannelResponse {

    return this.handle(request);

  }


  private handle(
    request: CouncilConsultationChannelRequest,
  ): CouncilConsultationChannelResponse {

    const invocationRequest:
      CouncilBicanhConsultationInvocationRequest = {

      requester:
        request.requester,

      question:
        request.question,

      kind:
        request.kind,

    };


    const result =
      this.invocation.invoke(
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

      consultation:
        result.consultation,

      respondedAt:
        new Date().toISOString(),

    };

  }

}
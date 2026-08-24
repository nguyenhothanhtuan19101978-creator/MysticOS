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

export class CouncilConsultationChannel {
  private readonly invocation =
    new CouncilBicanhConsultationInvocation();

  register(): void {
    queryBus.register(
      COUNCIL_BICANH_CONSULTATION_QUERY,
      (payload) => {
        return this.handle(
          payload as CouncilConsultationChannelRequest,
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
      requester: request.requester,
      question: request.question,
      kind: request.kind,
    };

    const result =
      this.invocation.invoke(invocationRequest);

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
import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import {
  NodeCouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/NodeCouncilBicanhCodeEvidenceProvider";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "./CouncilEvidenceResponseContract";

export class CouncilEvidenceRequestInvocation {

  private readonly codeEvidenceProvider =
    new NodeCouncilBicanhCodeEvidenceProvider();

  async invoke(
    request:
      CouncilEvidenceRequest,
  ):
    Promise<CouncilEvidenceResponse> {

    const bundle =
      await queryBus.executeAsync<
        CouncilBicanhEvidenceBundle | null
      >({

        name:
          "GET_EVIDENCE_BUNDLE",

        payload: {

          requester:
            request.requester,

          checkpoint:
            request.checkpoint,

          resource:
            request.resource,

          securityContext:
            request.securityContext,
        },
      });

    let codeEvidence;

    try {
      codeEvidence =
        await this.codeEvidenceProvider.capture(
          request.question,
        );
    } catch {
      codeEvidence =
        undefined;
    }

    const now =
      new Date().toISOString();

    return {

      kind:
        "COUNCIL_EVIDENCE_RESPONSE",

      request,

      accepted:
        bundle !== null,

      available:
        bundle?.available === true,

      bundle:
        bundle
          ? {
              ...bundle,
              codeEvidence,
            }
          : null,

      respondedAt:
        now,
    };
  }
}
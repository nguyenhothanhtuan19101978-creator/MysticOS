import {
  queryBus,
} from "../../../communication";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilBicanhCodeEvidenceProvider,
} from "../../evidence/retrieval/CouncilBicanhCodeEvidenceProvider";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "./CouncilEvidenceResponseContract";

export class CouncilEvidenceRequestInvocation {

  private readonly codeEvidenceProvider?:
    CouncilBicanhCodeEvidenceProvider;

  constructor(
    codeEvidenceProvider?:
      CouncilBicanhCodeEvidenceProvider,
  ) {
    this.codeEvidenceProvider =
      codeEvidenceProvider;
  }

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

    if (this.codeEvidenceProvider) {
      try {
        codeEvidence =
          await this.codeEvidenceProvider.capture(
            request.question,
          );
      } catch {
        codeEvidence =
          undefined;
      }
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
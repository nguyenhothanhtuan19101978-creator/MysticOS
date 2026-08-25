import { queryBus } from "../../../communication";

import type {
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";

import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "./CouncilBicanhEvidenceRuntimeContract";

import type {
  CouncilBicanhEvidenceBundle,
  CouncilBicanhEvidenceBundleInvocation as InvocationContract,
  CouncilBicanhEvidenceBundleRequest,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import {
  CouncilBicanhEvidenceBundleAssembler,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleAssembler";

export class CouncilBicanhEvidenceBundleInvocation
  implements InvocationContract
{
  private readonly assembler =
    new CouncilBicanhEvidenceBundleAssembler();

  invoke(
    request: CouncilBicanhEvidenceBundleRequest,
  ): CouncilBicanhEvidenceBundle {
    const content =
  queryBus.execute<CouncilBicanhEvidenceContentResponse>({
    name: "GET_CONTENT",

    payload: {
      requester:
        request.requester,
    },
  });


const runtime =
  queryBus.execute<CouncilBicanhEvidenceRuntimeResponse>({
    name: "GET_RUNTIME",

    payload: {
      requester:
        request.requester,
    },
  });

    if (content === null) {
      throw new Error(
        "Council Evidence Bundle requires GET_CONTENT evidence",
      );
    }

    if (runtime === null) {
      throw new Error(
        "Council Evidence Bundle requires GET_RUNTIME evidence",
      );
    }

    return this.assembler.assemble(
      request,
      content,
      runtime,
    );
  }
}
import { queryBus } from "../../../communication";

import type {
  CouncilBicanhEvidenceRuntimeRequest,
  CouncilBicanhEvidenceRuntimeResponse,
} from "./CouncilBicanhEvidenceRuntimeContract";

export class CouncilBicanhEvidenceRuntimeInvocation {
  invoke(
    request: CouncilBicanhEvidenceRuntimeRequest,
  ): CouncilBicanhEvidenceRuntimeResponse {
    void request;

    const runtime =
      queryBus.execute<CouncilBicanhEvidenceRuntimeResponse["runtime"]>({
        name: "GET_RUNTIME",
      });

    return {
      source: "BICANH",
      capability: "GET_RUNTIME",
      available: runtime !== null,
      runtime,
      retrievedAt: new Date().toISOString(),
    };
  }
}
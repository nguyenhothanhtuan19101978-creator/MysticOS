import { queryBus } from "../../../communication";

import type {
  CouncilBicanhEvidenceContentRequest,
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";

export class CouncilBicanhEvidenceContentInvocation {
  invoke(
    request: CouncilBicanhEvidenceContentRequest,
  ): CouncilBicanhEvidenceContentResponse {
    void request;

    const content =
      queryBus.execute({
        name: "GET_CONTENT",
      });

    return {
      source: "BICANH",
      capability: "GET_CONTENT",
      available:
        content !== null &&
        content !== undefined,
      content,
      retrievedAt:
        new Date().toISOString(),
    };
  }
}

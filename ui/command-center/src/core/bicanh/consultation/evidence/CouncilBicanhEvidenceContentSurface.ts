import {
  CouncilBicanhEvidenceContentInvocation,
} from "./CouncilBicanhEvidenceContentInvocation";

import type {
  CouncilBicanhEvidenceContentRequest,
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";

export class CouncilBicanhEvidenceContentSurface {
  private readonly invocation =
    new CouncilBicanhEvidenceContentInvocation();

  getContent(
    request: CouncilBicanhEvidenceContentRequest,
  ): CouncilBicanhEvidenceContentResponse {
    return this.invocation.invoke(request);
  }
}

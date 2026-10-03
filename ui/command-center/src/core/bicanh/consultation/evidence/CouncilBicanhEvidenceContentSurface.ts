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

  async getContent(
    request: CouncilBicanhEvidenceContentRequest,
  ): Promise<CouncilBicanhEvidenceContentResponse> {
    return await this.invocation.invoke(request);
  }
}
import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";

import type {
  CouncilBicanhEvidenceManifestRequest,
  CouncilBicanhEvidenceManifestResponse,
} from "./CouncilBicanhEvidenceManifestContract";

export class CouncilBicanhEvidenceManifestInvocation {
  private readonly bundleInvocation =
    new CouncilBicanhEvidenceBundleInvocation();

  invoke(
    request: CouncilBicanhEvidenceManifestRequest,
  ): CouncilBicanhEvidenceManifestResponse {
    const bundle =
      this.bundleInvocation.invoke({
        requester: request.requester,
        checkpoint: "LIVE",
      });

    return {
      source: "BICANH",
      capability: "GET_EVIDENCE_MANIFEST",
      available: bundle.manifest.complete,
      manifest: bundle.manifest,
      retrievedAt: new Date().toISOString(),
    };
  }
}
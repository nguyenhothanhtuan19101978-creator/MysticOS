import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import type {
  CouncilBicanhEvidenceManifest,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


import type {
  CouncilBicanhEvidenceManifestRequest,
  CouncilBicanhEvidenceManifestResponse,
} from "./CouncilBicanhEvidenceManifestContract";


export class CouncilBicanhEvidenceManifestInvocation {

  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();


  async invoke(
  request:
    CouncilBicanhEvidenceManifestRequest,
):
  Promise<CouncilBicanhEvidenceManifestResponse> {

  if (!request.resource) {
    throw new Error(
      "Council Evidence Bundle requires an evidence resource",
    );
  }

  const resource =
    request.resource;

  const bundle =
    await this.bundle.invoke({

      requester:
        request.requester,

      checkpoint:
        request.checkpoint ??
        "LIVE",

      resource:
        resource,

      securityContext:
        request.securityContext,

    });



    const manifest:
      CouncilBicanhEvidenceManifest =
      bundle.manifest;


    return {

      source:
        "BICANH",

      capability:
        "GET_EVIDENCE_MANIFEST",

      available:
        manifest.complete,

      manifest,

      retrievedAt:
        new Date().toISOString(),

    };

  }

}
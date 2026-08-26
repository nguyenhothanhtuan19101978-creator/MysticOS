import {
  CouncilBicanhEvidenceBundleInvocation,
} from "./CouncilBicanhEvidenceBundleInvocation";


import type {
  CouncilBicanhEvidenceManifest,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


export interface CouncilBicanhEvidenceManifestRequest {

  readonly requester:
    string;

  readonly checkpoint?:
    string;

  readonly resource?:
    string;

}


export interface CouncilBicanhEvidenceManifestResponse {

  readonly source:
    "BICANH";

  readonly capability:
    "GET_EVIDENCE_MANIFEST";

  readonly available:
    boolean;

  readonly manifest:
    CouncilBicanhEvidenceManifest;

  readonly retrievedAt:
    string;

}


export class CouncilBicanhEvidenceManifestInvocation {

  private readonly bundle =
    new CouncilBicanhEvidenceBundleInvocation();


  async invoke(
    request:
      CouncilBicanhEvidenceManifestRequest,
  ):
    Promise<CouncilBicanhEvidenceManifestResponse> {


    const bundle =
      await this.bundle.invoke({

        requester:
          request.requester,

        checkpoint:
          request.checkpoint ??
          "LIVE",

        resource:
          request.resource ??
          "http://localhost:5174/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

      });


    return {

      source:
        "BICANH",

      capability:
        "GET_EVIDENCE_MANIFEST",

      available:
        bundle.manifest.complete,

      manifest:
        bundle.manifest,

      retrievedAt:
        new Date().toISOString(),

    };

  }

}
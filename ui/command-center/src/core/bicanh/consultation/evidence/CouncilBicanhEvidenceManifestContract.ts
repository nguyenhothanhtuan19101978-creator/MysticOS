import type {
  CouncilBicanhEvidenceManifest,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";


export type {
  CouncilBicanhEvidenceManifest,
};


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
import type {
  CouncilBicanhEvidenceContentResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceContentContract";

import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceRuntimeContract";

export interface CouncilBicanhEvidenceBundleRequest {
  readonly requester: string;
  readonly checkpoint: string;
}

export interface CouncilBicanhEvidenceBundle {
  readonly kind: "COUNCIL_BICANH_EVIDENCE_BUNDLE";
  readonly checkpoint: string;
  readonly available: boolean;
  readonly capturedAt: string;

  readonly content: CouncilBicanhEvidenceContentResponse;
  readonly runtime: CouncilBicanhEvidenceRuntimeResponse;

  readonly manifest: CouncilBicanhEvidenceManifest;
}

export interface CouncilBicanhEvidenceManifest {
  readonly kind: "COUNCIL_BICANH_EVIDENCE_MANIFEST";
  readonly checkpoint: string;
  readonly capturedAt: string;

  readonly sources: readonly [
    "BICANH_CONTENT",
    "BICANH_RUNTIME"
  ];

  readonly capabilities: readonly [
    "GET_CONTENT",
    "GET_RUNTIME"
  ];

  readonly complete: boolean;
}

export interface CouncilBicanhEvidenceBundleInvocation {
  invoke(
    request: CouncilBicanhEvidenceBundleRequest,
  ): CouncilBicanhEvidenceBundle;
}
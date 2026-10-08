import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  CouncilBicanhEvidenceContentResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceContentContract";

import type {
  CouncilBicanhEvidenceRuntimeResponse,
} from "../../consultation/evidence/CouncilBicanhEvidenceRuntimeContract";

import type {
  CouncilBicanhEvidenceRetrievalResponse,
} from "../retrieval/CouncilBicanhEvidenceRetrievalContract";

import type {
  CouncilBicanhCodeEvidence,
} from "../retrieval/CouncilBicanhCodeEvidenceContract";

import type {
  DurableRealityProofVerification,
} from "../verification/DurableRealityProofVerificationContract";

export interface CouncilBicanhEvidenceBundleRequest {
  readonly requester: string;
  readonly checkpoint: string;
  readonly resource?: string;

  readonly acquisitionContext?: {
    readonly question?: string;
    readonly kind?: string;
  };

  readonly securityContext: SecurityContext;
}

export interface CouncilBicanhEvidenceBundle {
  readonly kind: "COUNCIL_BICANH_EVIDENCE_BUNDLE";
  readonly checkpoint: string;
  readonly resource: string;
  readonly available: boolean;
  readonly capturedAt: string;

  readonly content: CouncilBicanhEvidenceContentResponse;
  readonly runtime: CouncilBicanhEvidenceRuntimeResponse;
  readonly fileEvidence: CouncilBicanhEvidenceRetrievalResponse;

  readonly realityProofVerification:
    DurableRealityProofVerification | null;

  readonly manifest: CouncilBicanhEvidenceManifest;

  readonly codeEvidence?: CouncilBicanhCodeEvidence;
}

export interface CouncilBicanhEvidenceManifest {
  readonly kind: "COUNCIL_BICANH_EVIDENCE_MANIFEST";
  readonly checkpoint: string;
  readonly capturedAt: string;

  readonly sources: readonly [
    "BICANH_CONTENT",
    "BICANH_RUNTIME",
    "BICANH_FILE_EVIDENCE"
  ];

  readonly capabilities: readonly [
    "GET_CONTENT",
    "GET_RUNTIME",
    "GET_FILE_EVIDENCE"
  ];

  readonly complete: boolean;
}

export interface CouncilBicanhEvidenceBundleInvocation {
  invoke(
    request: CouncilBicanhEvidenceBundleRequest,
  ): Promise<CouncilBicanhEvidenceBundle>;
}

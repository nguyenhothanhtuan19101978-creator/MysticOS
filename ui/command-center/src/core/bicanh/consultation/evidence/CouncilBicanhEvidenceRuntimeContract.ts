import type {
  EvidenceRuntimeSnapshot,
} from "../../evidence/runtime/EvidenceRuntimeContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilBicanhEvidenceRuntimeRequest {
  readonly requester:
    string;

  readonly securityContext:
    SecurityContext;
}


export interface CouncilBicanhEvidenceRuntimeResponse
  extends EvidenceRuntimeSnapshot {

  readonly available:
    boolean;

  readonly capability:
    string;

  readonly retrievedAt:
    string;
}
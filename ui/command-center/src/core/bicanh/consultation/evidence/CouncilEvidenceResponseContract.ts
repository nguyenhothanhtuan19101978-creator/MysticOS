import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";


export interface CouncilEvidenceResponse {

  readonly kind:
    "COUNCIL_EVIDENCE_RESPONSE";

  readonly request:
    CouncilEvidenceRequest;

  readonly accepted:
    boolean;

  readonly available:
    boolean;

  readonly bundle:
    CouncilBicanhEvidenceBundle | null;

  readonly respondedAt:
    string;

}

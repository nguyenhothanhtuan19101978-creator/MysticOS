import type {
  EvidenceRuntimeSnapshot,
} from "../../evidence/runtime/EvidenceRuntimeContract";


export interface CouncilBicanhEvidenceRuntimeResponse
  extends EvidenceRuntimeSnapshot {

  readonly available: boolean;

}
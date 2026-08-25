import type {
  EvidenceRuntimeSnapshot,
} from "../../evidence/runtime/EvidenceRuntimeContract";


export interface CouncilBicanhEvidenceRuntimeRequest {
  readonly requester?: string;
}


export interface CouncilBicanhEvidenceRuntimeResponse
  extends EvidenceRuntimeSnapshot {

  readonly available: boolean;
  readonly capability: string;
  readonly retrievedAt: string;

}
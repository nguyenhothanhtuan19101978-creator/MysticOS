import type { EvidenceRuntimeSnapshot } from "../../evidence/runtime/EvidenceRuntimeContract";

export interface CouncilBicanhEvidenceRuntimeRequest {
  readonly requester: string;
}

export interface CouncilBicanhEvidenceRuntimeResponse {
  readonly source: "BICANH";
  readonly capability: "GET_RUNTIME";
  readonly available: boolean;
  readonly runtime: EvidenceRuntimeSnapshot | null;
  readonly retrievedAt: string;
}
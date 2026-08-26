import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";


export interface CouncilBicanhDashboardSnapshotRequest {
  readonly requester: string;
}


export interface CouncilBicanhDashboardSnapshotResponse {

  readonly source:
    "BICANH";

  readonly capability:
    "GET_DASHBOARD_SNAPSHOT";

  readonly available:
    boolean;

  readonly snapshot:
    EvidenceContentSnapshot;

  readonly retrievedAt:
    string;

}
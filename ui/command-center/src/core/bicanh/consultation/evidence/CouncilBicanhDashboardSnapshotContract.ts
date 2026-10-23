import type {
  EvidenceContentSnapshot,
} from "../../evidence/content/EvidenceContentContract";
import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

export interface CouncilBicanhDashboardSnapshotRequest {
  readonly requester: string;
  readonly securityContext: SecurityContext;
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
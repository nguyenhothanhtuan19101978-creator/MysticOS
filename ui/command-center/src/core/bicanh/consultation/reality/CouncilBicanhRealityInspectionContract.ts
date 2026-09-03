import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilBicanhRealityInspectionRequest {

  readonly requester:
    string;

  readonly workId:
    string;

  readonly question:
    string;

  readonly securityContext:
    SecurityContext;

}


export interface CouncilBicanhRealityInspectionResponse {

  readonly capability:
    "INSPECT-REALITY";

  readonly available:
    boolean;

  readonly capturedAt:
    string;

  readonly report:
    RealityInspectionReport | null;

}

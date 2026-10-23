import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "./CouncilBicanhAutonomousEvidenceWorkContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkLifecycle,
} from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";


export interface CouncilBicanhAutonomousEvidenceWorkRuntimeRequest
  extends CouncilBicanhAutonomousEvidenceWorkRequest {
}


export interface CouncilBicanhAutonomousEvidenceWorkRuntimeResponse {

  readonly work:
    CouncilBicanhAutonomousEvidenceWorkResponse;

  readonly lifecycle:
    CouncilBicanhAutonomousEvidenceWorkLifecycle;

}
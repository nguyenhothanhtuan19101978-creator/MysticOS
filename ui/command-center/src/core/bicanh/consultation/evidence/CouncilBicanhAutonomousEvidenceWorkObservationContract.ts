import type {
  CouncilBicanhAutonomousEvidenceWorkLifecycle,
} from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";


export interface CouncilBicanhAutonomousEvidenceWorkObservation {

  readonly workId:
    string;

  readonly objective:
    string;

  readonly status:
    CouncilBicanhAutonomousEvidenceWorkLifecycle["status"];

  readonly createdAt:
    string;

  readonly startedAt?:
    string;

  readonly completedAt?:
    string;

  readonly failureReason?:
    string;

  readonly observedAt:
    string;

}

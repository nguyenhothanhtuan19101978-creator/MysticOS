export type CouncilBicanhAutonomousEvidenceWorkStatus =
  | "CREATED"
  | "RUNNING"
  | "COMPLETED"
  | "FAILED";


export interface CouncilBicanhAutonomousEvidenceWorkLifecycle {

  readonly workId:
    string;

  readonly objective:
    string;

  readonly status:
    CouncilBicanhAutonomousEvidenceWorkStatus;

  readonly createdAt:
    string;

  readonly startedAt?:
    string;

  readonly completedAt?:
    string;

  readonly failureReason?:
    string;

}

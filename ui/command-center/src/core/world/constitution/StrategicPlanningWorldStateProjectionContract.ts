export type StrategicPlanningPlanStatus =
  | "DRAFT"
  | "ACTIVE"
  | "COMPLETED"
  | "FAILED";

export interface StrategicPlanningPlanProjection {
  readonly planId: string;
  readonly title: string;
  readonly objective: string;
  readonly status: StrategicPlanningPlanStatus;
  readonly progress: number;
  readonly milestoneCount: number;
  readonly completedMilestones: number;
}

export interface StrategicPlanningWorldStateProjection {
  readonly projectionId: string;
  readonly timestamp: number;
  readonly totalPlans: number;
  readonly activePlans: number;
  readonly completedPlans: number;
  readonly plans: readonly StrategicPlanningPlanProjection[];
}

export interface StrategicPlanningWorldStateProjectionProvider {
  project(): StrategicPlanningWorldStateProjection;
}

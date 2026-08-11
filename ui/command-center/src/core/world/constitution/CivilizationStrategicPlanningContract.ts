export type StrategicPlanningPriority =
  | "LOW"
  | "NORMAL"
  | "HIGH"
  | "CRITICAL";

export type StrategicPlanningStatus =
  | "PROPOSED"
  | "APPROVED"
  | "ACTIVE"
  | "COMPLETED"
  | "BLOCKED"
  | "CANCELLED";

export interface StrategicPlanningContext {
  civilizationId: string;
  knowledgeContextIds: string[];
  memoryContextIds: string[];
  createdAt: number;
}

export interface StrategicObjective {
  objectiveId: string;
  title: string;
  description: string;
  priority: StrategicPlanningPriority;
}

export interface StrategicPlanContract {
  planId: string;
  context: StrategicPlanningContext;
  objective: StrategicObjective;
  status: StrategicPlanningStatus;
  rationale: string;
  evidenceIds: string[];
  createdAt: number;
  updatedAt: number;
}

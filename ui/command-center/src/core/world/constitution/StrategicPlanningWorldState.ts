import type {
  StrategicPlan
} from "../../runtime/RuntimeStrategicPlanningEngine";

export interface StrategicPlanningWorldState {
  plans: StrategicPlan[];
  summary: {
    total: number;
    active: number;
    completed: number;
  };
  timestamp: number;
}

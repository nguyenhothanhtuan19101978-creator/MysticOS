import type {
  RuntimeStrategicPlanningEngine
} from "../../runtime/RuntimeStrategicPlanningEngine";

import type {
  StrategicPlanningWorldState
} from "./StrategicPlanningWorldState";

export class StrategicPlanningWorldStateProjectionAdapter {

  project(
    engine: RuntimeStrategicPlanningEngine
  ): StrategicPlanningWorldState {

    const plans = engine.all();

    const status = engine.status();

    return {
      plans,
      summary: {
        total: status.plans,
        active: status.active,
        completed: status.completed
      },
      timestamp: Date.now()
    };
  }
}

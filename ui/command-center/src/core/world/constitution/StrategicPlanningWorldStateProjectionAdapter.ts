import type {
  RuntimeStrategicPlanningEngine
} from "../../runtime/RuntimeStrategicPlanningEngine";

import type {
  StrategicPlanningWorldStateProjection,
  StrategicPlanningPlanProjection,
  StrategicPlanningWorldStateProjectionProvider
} from "./StrategicPlanningWorldStateProjectionContract";

export class StrategicPlanningWorldStateProjectionAdapter
  implements StrategicPlanningWorldStateProjectionProvider {

  private readonly engine: RuntimeStrategicPlanningEngine;

  constructor(
    engine: RuntimeStrategicPlanningEngine
  ) {
    this.engine = engine;
  }

  project(): StrategicPlanningWorldStateProjection {

    const plans = this.engine.all();

    const projections: StrategicPlanningPlanProjection[] =
      plans.map(plan => {

        const completedMilestones =
          plan.milestones.filter(
            milestone => milestone.status === "DONE"
          ).length;

        const progress =
          plan.milestones.length === 0
            ? 0
            : plan.milestones.reduce(
                (sum, milestone) => sum + milestone.progress,
                0
              ) / plan.milestones.length;

        return {
          planId: plan.id,
          title: plan.title,
          objective: plan.objective,
          status: plan.status,
          progress,
          milestoneCount: plan.milestones.length,
          completedMilestones
        };
      });

    const status = this.engine.status();

    return {
      projectionId: crypto.randomUUID(),
      timestamp: Date.now(),
      totalPlans: status.plans,
      activePlans: status.active,
      completedPlans: status.completed,
      plans: projections
    };
  }
}

import type {
  StrategicPlanContract
} from "./CivilizationStrategicPlanningContract";

import {
  CivilizationStrategicPlanningRuntimeAdapter
} from "./CivilizationStrategicPlanningRuntimeAdapter";

export interface CivilizationStrategicPlanningDirectorAdvisory {
  plan: StrategicPlanContract;
  decision: "ALLOW" | "REVIEW" | "DENY";
  advisoryOnly: true;
}

export class CivilizationStrategicPlanningDirectorAdvisoryService {

  private readonly adapter =
    new CivilizationStrategicPlanningRuntimeAdapter();

  advise(
    civilizationId: string,
    objectiveId: string,
    objective: string,
    rationale: string,
    evidenceIds: string[] = []
  ): CivilizationStrategicPlanningDirectorAdvisory {

    const result =
      this.adapter.evaluate(
        civilizationId,
        objectiveId,
        objective,
        objective,
        rationale,
        evidenceIds
      );

    return {
      plan: result.plan,
      decision: result.governance.decision,
      advisoryOnly: true
    };
  }
}

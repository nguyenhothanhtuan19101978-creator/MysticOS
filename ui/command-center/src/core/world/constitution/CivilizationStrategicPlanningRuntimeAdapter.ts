import {
  CivilizationStrategicPlanningEvidenceAdapter
} from "./CivilizationStrategicPlanningEvidenceAdapter";

import {
  CivilizationStrategicPlanningIntelligenceEngine
} from "./CivilizationStrategicPlanningIntelligenceEngine";

import {
  CivilizationStrategicPlanningGovernanceBoundary
} from "./CivilizationStrategicPlanningGovernanceBoundary";

export class CivilizationStrategicPlanningRuntimeAdapter {

  private readonly evidenceAdapter =
    new CivilizationStrategicPlanningEvidenceAdapter();

  private readonly intelligence =
    new CivilizationStrategicPlanningIntelligenceEngine();

  private readonly governance =
    new CivilizationStrategicPlanningGovernanceBoundary();

  evaluate(
    civilizationId: string,
    objectiveId: string,
    objectiveTitle: string,
    objectiveDescription: string,
    rationale: string,
    evidenceIds: string[] = []
  ) {

    const context =
      this.evidenceAdapter.createContext(
        civilizationId
      );

    const plan =
      this.intelligence.proposePlan(
        context,
        {
          objectiveId,
          title: objectiveTitle,
          description: objectiveDescription,
          priority: "NORMAL"
        },
        rationale,
        evidenceIds
      );

    return {
      plan,
      governance:
        this.governance.evaluate(plan)
    };
  }
}

import type { CivilizationStrategicPlanningWorldContext } from "./CivilizationStrategicPlanningWorldContext";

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

  evaluateWorldContext(
    context: CivilizationStrategicPlanningWorldContext,
    objectiveId: string,
    objectiveTitle: string,
    objectiveDescription: string,
    rationale: string
  ) {

    const evidenceIds =
      context.relevantEvents.map(
        event => event.id
      );

    return this.evaluate(
      context.civilizationId,
      objectiveId,
      objectiveTitle,
      objectiveDescription,
      rationale,
      evidenceIds
    );
  }
}

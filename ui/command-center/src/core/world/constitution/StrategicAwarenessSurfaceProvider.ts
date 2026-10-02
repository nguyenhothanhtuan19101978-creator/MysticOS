import type {
  StrategicAwarenessMetric,
  StrategicAwarenessSurface,
  StrategicAwarenessSurfaceProvider as StrategicAwarenessSurfaceProviderContract,
} from "./StrategicAwarenessSurfaceContract";

import type {
  StrategicPlanningWorldStateProjection,
  StrategicPlanningWorldStateProjectionProvider,
} from "./StrategicPlanningWorldStateProjectionContract";

import {
  strategicPlanningWorldStateProjectionProvider,
} from "./StrategicPlanningWorldStateProjectionProvider";

import type {
   ProductionObjectiveSource,
} from "../../council/work/ProductionObjectiveSource";

import {
  productionObjectiveSource,
} from "../../council/work/ProductionObjectiveSource";

export class StrategicAwarenessSurfaceProvider
  implements StrategicAwarenessSurfaceProviderContract
{
  private readonly projectionProvider:
  StrategicPlanningWorldStateProjectionProvider;

private readonly objectiveSource:
  ProductionObjectiveSource;
  constructor(
  projectionProvider:
    StrategicPlanningWorldStateProjectionProvider =
      strategicPlanningWorldStateProjectionProvider,
  objectiveSource:
    ProductionObjectiveSource =
      productionObjectiveSource,
) {
  this.projectionProvider = projectionProvider;
  this.objectiveSource = objectiveSource;
}

  getSurface(): StrategicAwarenessSurface {
    const projection:
      StrategicPlanningWorldStateProjection =
        this.projectionProvider.project();

    const metrics: StrategicAwarenessMetric[] = [
      {
        id: "strategic.total-plans",
        name: "Total Strategic Plans",
        value: projection.totalPlans,
        status:
          projection.totalPlans > 0
            ? "HEALTHY"
            : "WARNING",
      },
      {
        id: "strategic.active-plans",
        name: "Active Strategic Plans",
        value: projection.activePlans,
        status:
          projection.activePlans > 0
            ? "HEALTHY"
            : "WARNING",
      },
      {
        id: "strategic.completed-plans",
        name: "Completed Strategic Plans",
        value: projection.completedPlans,
        status: "HEALTHY",
      },
    ];

    const productionObjective =
      this.objectiveSource.getCurrentObjective();
console.log(
  "[TRACE AWARENESS SURFACE]",
  {
    objective:
      productionObjective?.objective,
    source:
      productionObjective?.source,
    signalId:
      productionObjective?.objectiveId,
  },
);      

    return {
      surfaceId: crypto.randomUUID(),
      timestamp: Date.now(),

      awarenessLevel:
        projection.totalPlans > 0
          ? "ACTIVE"
          : "OBSERVING",

      health: "HEALTHY",

      metrics,

      signals: [
        {
          signalId: projection.projectionId,
          source:
            productionObjective?.source ??
            "StrategicPlanningWorldStateProjection",
          level:
            productionObjective
              ? "ACTIVE"
              : "OBSERVING",
          message:
            productionObjective
              ? "Production strategic objective detected."
              : "Strategic planning awareness projection updated.",
          timestamp:
            productionObjective?.timestamp ??
            projection.timestamp,

          ...(productionObjective
            ? {
                demand: {
                  issue:
                    "strategic-plan-requires-runtime-evidence",
                  target:
                    productionObjective.objectiveId,
                  provenance:
                    productionObjective.source,
                  evidencePath:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
                  objective:
                    productionObjective.objective,
                  question:
                    "What runtime evidence is currently available for Council?",
                  checkpoint:
                    projection.projectionId,
                },
              }
            : {}),
        },
      ],
    };
  }
}

export const strategicAwarenessSurfaceProvider =
  new StrategicAwarenessSurfaceProvider();

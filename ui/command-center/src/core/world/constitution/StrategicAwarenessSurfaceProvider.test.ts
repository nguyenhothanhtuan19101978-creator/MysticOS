import { describe, expect, it } from "vitest";

import {
  StrategicAwarenessSurfaceProvider,
} from "./StrategicAwarenessSurfaceProvider";

import type {
  StrategicPlanningWorldStateProjection,
} from "./StrategicPlanningWorldStateProjectionContract";

describe(
  "StrategicAwarenessSurfaceProvider",
  () => {

    it(
      "forms structured demand from an active strategic plan",
      () => {

        const projection:
          StrategicPlanningWorldStateProjection = {
            projectionId:
              "projection-demand-001",

            timestamp: 1,

            totalPlans: 1,

            activePlans: 1,

            completedPlans: 0,

            plans: [
              {
                planId:
                  "plan-runtime-evidence-001",

                title:
                  "Verify Council runtime evidence",

                objective:
                  "Verify runtime evidence availability for Council",

                status:
                  "ACTIVE",

                progress: 0.5,

                milestoneCount: 2,

                completedMilestones: 1,
              },
            ],
          };

        const provider =
  new StrategicAwarenessSurfaceProvider(
    {
      project: () => projection,
    },
    {
      getCurrentObjective: () => ({
        objectiveId:
          "plan-runtime-evidence-001",

        objective:
          "Verify runtime evidence availability for Council",

        source:
          "StrategicPlanningWorldStateProjection",

        timestamp: 1,
      }),
    },
  );
        const surface =
          provider.getSurface();

        expect(surface.signals).toHaveLength(1);

        expect(surface.signals[0].demand)
          .toEqual({
            issue:
              "strategic-plan-requires-runtime-evidence",

            target:
              "plan-runtime-evidence-001",

            provenance:
              "StrategicPlanningWorldStateProjection",

            evidencePath:
  "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",

            objective:
              "Verify runtime evidence availability for Council",

            question:
              "What runtime evidence is currently available for Council?",

            checkpoint:
              "projection-demand-001",
          });
      },
    );
  },
);

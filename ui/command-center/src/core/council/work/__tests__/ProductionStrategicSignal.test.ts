import { describe, expect, it } from "vitest";

import {
  StrategicPlanningProductionSignalSource,
} from "../ProductionStrategicSignalSource";

import {
  ProductionStrategicSignalRuntime,
} from "../ProductionStrategicSignalRuntime";

import {
  StrategicProductionObjectiveSource,
} from "../ProductionObjectiveSource";

describe(
  "Production strategic signal",
  () => {
    it(
      "reads a production strategic signal from runtime reality",
      () => {
        const runtime =
          new ProductionStrategicSignalRuntime();

        const signal = runtime.publish(
          "Verify autonomous Council evidence acquisition",
          "Production reality requires runtime verification.",
        );

        const signalSource =
          new StrategicPlanningProductionSignalSource(
            runtime,
          );

        expect(
          signalSource.getCurrentSignal(),
        ).toEqual(signal);
      },
    );

    it(
      "adapts the production signal into a Council objective",
      () => {
        const signalSource = {
          getCurrentSignal: () => ({
            signalId: "STRATEGIC-A-001",
            objective:
              "Autonomously inspect production reality",
            rationale:
              "Production strategic signal",
            source: "ProductionStrategicSignal",
            timestamp: 3000,
          }),
        };

        const objectiveSource =
          new StrategicProductionObjectiveSource(
            signalSource,
          );

        expect(
          objectiveSource.getCurrentObjective(),
        ).toEqual({
          objectiveId: "STRATEGIC-A-001",
          objective:
            "Autonomously inspect production reality",
          source: "ProductionStrategicSignal",
          timestamp: 3000,
        });
      },
    );
  },
);
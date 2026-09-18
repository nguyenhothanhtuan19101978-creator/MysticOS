import { describe, expect, it } from "vitest";

import {
  ProductionStrategicSignalRuntime,
} from "../ProductionStrategicSignalRuntime";

describe(
  "Production strategic signal runtime",
  () => {
    it(
      "forms a strategic signal directly from production reality",
      () => {
        const runtime =
          new ProductionStrategicSignalRuntime();

        const signal = runtime.publish(
          "Autonomously inspect current Council runtime",
          "Production reality requires runtime verification.",
        );

        expect(signal.signalId).toMatch(
          /^STRATEGIC-/,
        );

        expect(signal.objective).toBe(
          "Autonomously inspect current Council runtime",
        );

        expect(signal.rationale).toBe(
          "Production reality requires runtime verification.",
        );

        expect(signal.source).toBe(
          "ProductionReality",
        );

        expect(runtime.getCurrentSignal()).toEqual(
          signal,
        );
      },
    );

    it(
      "rejects an empty production objective",
      () => {
        const runtime =
          new ProductionStrategicSignalRuntime();

        expect(() =>
          runtime.publish(
            "   ",
            "Invalid production signal",
          ),
        ).toThrow(
          "Production strategic objective must not be empty.",
        );
      },
    );
  },
);
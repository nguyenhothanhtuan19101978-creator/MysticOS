import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  runtimeAutonomousCivilizationDirector,
} from "../../../runtime/RuntimeAutonomousCivilizationDirector";

import {
  strategicAwarenessDemandProducer,
} from "../../../BootSequence";

import {
  productionStrategicSignalRuntime,
} from "../ProductionStrategicSignalRuntime";

import {
  councilWorkIntentQueue,
} from "../CouncilWorkIntentSource";

import {
  councilAutonomousActivation,
} from "../CouncilAutonomousActivation";

import {
  councilWorkLoop,
} from "../CouncilWorkLoop";

import {
  securityContextManager,
} from "../../../security/context/SecurityContextManager";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

describe(
  "Production civilization direction to autonomous Council demand",
  () => {
    beforeEach(() => {
      vi.restoreAllMocks();

      productionStrategicSignalRuntime.clear();

      while (
        councilWorkIntentQueue.size() > 0
      ) {
        void councilWorkIntentQueue.getNextIntent();
      }

      securityContextManager.setContext(
        createTestSecurityContext(),
      );
    });

    it(
      "forms and activates Council demand from the real civilization director runtime path",
      async () => {
        const invokeSpy =
          vi.spyOn(
            councilWorkLoop,
            "invoke",
          ).mockResolvedValue({
            kind: "COUNCIL_WORK",
            workId:
              "production-director-demand-001",
            status: "COMPLETED",
            iterations: [],
            finalResponse: null,
          } as never);

        strategicAwarenessDemandProducer.start();

      const directive =
          runtimeAutonomousCivilizationDirector.direct(
            "Autonomously inspect current Council runtime",
          );

        expect(
          directive.objective,
        ).toBe(
          "Autonomously inspect current Council runtime",
        );

        const signal =
          productionStrategicSignalRuntime
            .getCurrentSignal();

        expect(signal).not.toBeNull();

        expect(
          signal?.objective,
        ).toBe(
          "Autonomously inspect current Council runtime",
        );

        expect(
          signal?.source,
        ).toBe(
          "RuntimeAutonomousCivilizationDirector",
        );

        expect(
          signal?.timestamp,
        ).toBeGreaterThan(0);

        expect(
          councilWorkIntentQueue.size(),
        ).toBe(1);

        const result =
          await councilAutonomousActivation
            .activateNext();

        expect(
          result.activated,
        ).toBe(true);

        expect(
          result.result?.status,
        ).toBe("COMPLETED");

        expect(
          invokeSpy,
        ).toHaveBeenCalledTimes(1);

        const request =
          invokeSpy.mock.calls[0][0] as {
            objective: string;
            requester: string;
            question: string;
            checkpoint: string;
            resource: string;
          };

        expect(
          request.objective,
        ).toBe(
          "Autonomously inspect current Council runtime",
        );

        expect(
          request.requester,
        ).toBe(
          "RuntimeAutonomousCivilizationDirector",
        );

        expect(
          request.question,
        ).toBe(
          "What runtime evidence is currently available for Council?",
        );

        expect(
          request.resource,
        ).toBe(
          "http://localhost:5173/evidence/MCK-UI-REALITY-REFINEMENT-001-search.txt",
        );

        expect(
          request.checkpoint,
        ).toBeTruthy();

        expect(
          councilWorkIntentQueue.size(),
        ).toBe(0);

        strategicAwarenessDemandProducer.stop();
      },
    );
  },
);



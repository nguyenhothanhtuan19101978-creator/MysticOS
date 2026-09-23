import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  startViteE2ERuntime,
  stopViteE2ERuntime,
} from "../../../../test/e2e/ViteE2ERuntime";

import {
  ProductionStrategicSignalRuntime,
} from "../ProductionStrategicSignalRuntime";

import {
  StrategicProductionObjectiveSource,
} from "../ProductionObjectiveSource";

import {
  StrategicAwarenessSurfaceProvider,
} from "../../../world/constitution/StrategicAwarenessSurfaceProvider";

import {
  StrategicAwarenessDemandProducer,
} from "../StrategicAwarenessDemandProducer";

import {
  ProductionDemandFormationBoundary,
} from "../ProductionDemandFormationBoundary";

import {
  councilWorkIntentQueue,
} from "../CouncilWorkIntentSource";

import {
  CouncilAutonomousWorkRuntime,
} from "../CouncilAutonomousWorkRuntime";

import {
  securityContextManager,
} from "../../../security/context/SecurityContextManager";

import {
  bootCommunication,
} from "../../../kernel/boot/bootCommunication";

import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import type {
  StrategicAwarenessSurfaceListener,
  StrategicAwarenessSurfaceSignal,
} from "../../../world/constitution/StrategicAwarenessSurfaceSignalContract";

import type {
  StrategicAwarenessSurface,
} from "../../../world/constitution/StrategicAwarenessSurfaceContract";

import type {
  StrategicPlanningWorldStateProjection,
} from "../../../world/constitution/StrategicPlanningWorldStateProjectionContract";

import {
  CouncilAutonomousActivation,
  type CouncilAutonomousActivationResult,
} from "../CouncilAutonomousActivation";


class ProductionRealityAwarenessSignal
  implements StrategicAwarenessSurfaceSignal
{
  private readonly provider:
    StrategicAwarenessSurfaceProvider;

  constructor(
    provider:
      StrategicAwarenessSurfaceProvider,
  ) {
    this.provider = provider;
  }

  subscribe(
    listener:
      StrategicAwarenessSurfaceListener,
  ): () => void {
    listener(
      this.provider.getSurface(),
    );

    return () => {};
  }

  getSnapshot():
    StrategicAwarenessSurface {
    return this.provider.getSurface();
  }
}


async function waitForActivationResult(
  getResult: () => CouncilAutonomousActivationResult | null,
  getError: () => unknown,
<<<<<<< HEAD
  timeoutMs = 30000,
=======
  ): Promise<CouncilAutonomousActivationResult> {
  const startedAt = Date.now();

  while (getResult() === null) {
    const error = getError();

    if (
      error !== null &&
      error !== undefined
    ) {
      throw error;
    }

    if (
      Date.now() - startedAt >= timeoutMs
    ) {
      throw new Error(
        "Timed out waiting for Council autonomous activation result",
      );
    }

    await new Promise<void>((resolve) => {
      setTimeout(resolve, 10);
    });
  }

  return getResult() as CouncilAutonomousActivationResult;
}


describe(
  "MCK-COUNCIL-PRODUCTION-DEMAND-AUTONOMOUS-ACTIVATION-E2E",
  () => {

    beforeAll(async () => {
      await startViteE2ERuntime();
    });

    afterAll(async () => {
      await stopViteE2ERuntime();
    });

    beforeEach(() => {
      vi.restoreAllMocks();

      while (
        councilWorkIntentQueue.size() > 0
      ) {
        void councilWorkIntentQueue
          .getNextIntent();
      }
    });

    it(
  "carries a real production signal through autonomous demand formation, runtime activation, real evidence acquisition, and Decision Context",
  async () => {

    await bootCommunication();

        const securityContext =
          createTestSecurityContext();

        const contextSpy =
          vi
            .spyOn(
              securityContextManager,
              "getContext",
            )
            .mockReturnValue(
              securityContext,
            );

        const signalRuntime =
          new ProductionStrategicSignalRuntime();

        signalRuntime.publish(
          "Autonomously inspect current Council runtime",
          "Production reality requires runtime verification.",
        );

        const objectiveSource =
          new StrategicProductionObjectiveSource(
            signalRuntime,
          );

        const projectionProvider = {
          project():
            StrategicPlanningWorldStateProjection {
            return {
              projectionId:
                "MCK-PRODUCTION-DEMAND-ACTIVATION-PROJECTION-001",

              timestamp: Date.now(),

              totalPlans: 0,

              activePlans: 0,

              completedPlans: 0,

              plans: [],
            };
          },
        };

        const awarenessProvider =
          new StrategicAwarenessSurfaceProvider(
            projectionProvider,
            objectiveSource,
          );

        const awarenessSignal =
          new ProductionRealityAwarenessSignal(
            awarenessProvider,
          );

        const producer =
          new StrategicAwarenessDemandProducer(
            awarenessSignal,
            new ProductionDemandFormationBoundary(),
            councilWorkIntentQueue,
          );

        let activationResult:
          CouncilAutonomousActivationResult | null = null;

        let activationError:
          unknown = null;

        const activation =
          new CouncilAutonomousActivation(
            councilWorkIntentQueue,
          );

        const originalActivateNext =
          activation.activateNext.bind(
            activation,
          );

        vi.spyOn(
          activation,
          "activateNext",
        ).mockImplementation(
          async () => {
            console.log(
              "=== E2E ACTIVATE NEXT ENTER ===",
            );

            try {
              const result =
                await originalActivateNext();

              console.log(
                "=== E2E ACTIVATE NEXT RESOLVED ===",
                result,
              );

              activationResult = result;

              return result;
            } catch (error) {
              console.error(
                "=== E2E ACTIVATE NEXT ERROR ===",
                error,
              );

              activationError = error;

              throw error;
            }
          },
        );

        const runtime =
          new CouncilAutonomousWorkRuntime({
            activation,
          });

        try {
          producer.start();

          expect(
            councilWorkIntentQueue.size(),
          ).toBe(1);

          console.log(
            "=== E2E ACTIVATION INSTANCE READY ===",
          );

          runtime.start();

          console.log(
            "=== E2E RUNTIME START RETURNED ===",
          );

          const completedActivation =
            await waitForActivationResult(
              () => activationResult,
              () => activationError,
            );

          expect(
            completedActivation.activated,
          ).toBe(true);

          expect(
            completedActivation.result,
          ).not.toBeNull();

          expect(
            completedActivation.result?.status,
          ).toBe(
            "COMPLETED",
          );

          expect(
            completedActivation.result?.finalResponse,
          ).not.toBeNull();

          expect(
            completedActivation.result?.finalResponse?.evidenceAvailable,
          ).toBe(true);

          expect(
            completedActivation.result?.finalResponse?.authority.authoritative,
          ).toBe(true);

          expect(
            completedActivation.result?.finalResponse?.decisionContext,
          ).toBeDefined();

        } finally {
          runtime.stop();
          producer.stop();
          contextSpy.mockRestore();
        }
      },
<<<<<<< HEAD
      30000,
=======
      15000,
>>>>>>> 784856bb (test: verify production autonomous reality demand activation)
    );
  },
);

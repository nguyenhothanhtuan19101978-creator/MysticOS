import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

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
  securityContextManager,
} from "../../../security/context/SecurityContextManager";

import {
  councilAutonomousActivation,
} from "../CouncilAutonomousActivation";

import {
  councilWorkLoop,
} from "../CouncilWorkLoop";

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

describe(
  "Production reality to Council demand formation",
  () => {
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
      "forms autonomous Council demand from a production strategic signal",
      async () => {
        const runtime =
          new ProductionStrategicSignalRuntime();

        runtime.publish(
          "Autonomously inspect current Council runtime",
          "Production reality requires runtime verification.",
        );

        const objectiveSource =
          new StrategicProductionObjectiveSource(
            runtime,
          );

        const projectionProvider = {
  project():
    StrategicPlanningWorldStateProjection {
    return {
      projectionId:
        "PRODUCTION-REALITY-PROJECTION-001",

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

        const context =
          createTestSecurityContext();

        securityContextManager.setContext(
          context,
        );

        const invokeSpy =
          vi.spyOn(
            councilWorkLoop,
            "invoke",
          ).mockResolvedValue({
            kind: "COUNCIL_WORK",
            workId:
              "production-reality-demand-001",
            status: "COMPLETED",
            iterations: [],
            finalResponse: null,
          } as never);

        producer.start();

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
          result.result,
        ).not.toBeNull();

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
        ).toBe("ProductionReality");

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
      },
    );
  },
);
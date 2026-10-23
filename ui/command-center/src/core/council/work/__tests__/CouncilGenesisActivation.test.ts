import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import {
    CouncilAutonomousActivation,
} from "../CouncilAutonomousActivation";

import {
    councilWorkLoop,
} from "../CouncilWorkLoop";

import {
    securityContextManager,
} from "../../../security/context/SecurityContextManager";

import type {
    CouncilWorkIntent,
    CouncilWorkIntentSource,
} from "../CouncilWorkIntentSource";

import type {
    CouncilWorkRequest,
} from "../CouncilWorkContract";
import {
  StrategicAwarenessDemandProducer,
} from "../StrategicAwarenessDemandProducer";

import {
  ProductionDemandFormationBoundary,
} from "../ProductionDemandFormationBoundary";

import type {
  StrategicAwarenessSurface,
} from "../../../world/constitution/StrategicAwarenessSurfaceContract";

import type {
  StrategicAwarenessSurfaceListener,
} from "../../../world/constitution/StrategicAwarenessSurfaceSignalContract";

import {
  councilWorkIntentQueue,
} from "../CouncilWorkIntentSource";
import {
  createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";
import {
  councilAutonomousActivation,
} from "../CouncilAutonomousActivation";
function createIntent(): CouncilWorkIntent {
    return {
        intentId: "genesis-integration-001",
        requester: "council",
        objective: "Prove autonomous Genesis activation",
        question: "Can Council continue work autonomously?",
        checkpoint: "PHASE-1-GENESIS",
        resource: "integration-test",
    };
}

describe("Council Genesis Autonomous Activation", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
    });

    it("fails closed without consuming intent when security context is invalid", async () => {
        const intent = createIntent();

        const source: CouncilWorkIntentSource = {
            getNextIntent: vi.fn()
                .mockResolvedValue(intent),
        };

        vi.spyOn(
            securityContextManager,
            "getContext",
        ).mockReturnValue(null);

        const invokeSpy = vi.spyOn(
            councilWorkLoop,
            "invoke",
        );

        const activation =
            new CouncilAutonomousActivation(source);

        const result =
            await activation.activateNext();

        expect(result.activated).toBe(false);

        expect(
            source.getNextIntent,
        ).not.toHaveBeenCalled();

        expect(
            invokeSpy,
        ).not.toHaveBeenCalled();
    });

    it("consumes intent and reaches CouncilWorkLoop with trusted context", async () => {
        const intent = createIntent();

        const source: CouncilWorkIntentSource = {
            getNextIntent: vi.fn()
                .mockResolvedValue(intent),
        };

        const securityContext = {
            contextId: "integration-context-001",

            authentication: {
                status: "AUTHENTICATED",
            },

            session: {
                status: "ACTIVE",
            },

            status: "VALID",

            authorization: {
                capabilities: ["EVIDENCE_READ"],
            },
        } as never;

        vi.spyOn(
            securityContextManager,
            "getContext",
        ).mockReturnValue(securityContext);

        const invokeSpy = vi.spyOn(
    councilWorkLoop,
    "invoke",
).mockResolvedValue({
    kind: "COUNCIL_WORK",
    workId: intent.intentId,
    status: "COMPLETED",
    iterations: [],
    finalResponse: null,
} as never);

        const activation =
            new CouncilAutonomousActivation(source);

        const result =
            await activation.activateNext();

        expect(result.activated).toBe(true);

        expect(
            source.getNextIntent,
        ).toHaveBeenCalledTimes(1);

        expect(
            invokeSpy,
        ).toHaveBeenCalledTimes(1);

        const request = invokeSpy.mock.calls[0][0] as CouncilWorkRequest;

        expect(request.workId)
            .toBe(intent.intentId);

        expect(request.objective)
            .toBe(intent.objective);

        expect(request.question)
            .toBe(intent.question);

        expect(request.checkpoint)
            .toBe(intent.checkpoint);

        expect(request.securityContext)
            .toBe(securityContext);
    });
});
class IntegrationAwarenessSignal {

  private readonly surface:
    StrategicAwarenessSurface;

  constructor(
    surface:
      StrategicAwarenessSurface,
  ) {
    this.surface =
      surface;
  }

  subscribe(
    listener: StrategicAwarenessSurfaceListener,
  ): () => void {
    listener(this.surface);

    return () => {};
  }

  getSnapshot():
    StrategicAwarenessSurface {
    return this.surface;
  }
}


function createIntegrationDemandSurface():
  StrategicAwarenessSurface {
  return {
    surfaceId:
      "MCK-PRODUCTION-DEMAND-INTEGRATION-SURFACE-001",

    timestamp: 1,

    awarenessLevel:
      "CRITICAL",

    health:
      "WARNING",

    metrics: [],

    signals: [
      {
        signalId:
          "MCK-PRODUCTION-DEMAND-INTEGRATION-001",

        source:
          "StrategicRuntime",

        level:
          "CRITICAL",

        message:
          "Strategic planning awareness projection updated.",

        demand: {
          issue:
            "missing-runtime-evidence",

          target:
            "CouncilRuntime",

          provenance:
            "StrategicRuntime",

          evidencePath:
            "runtime://council",

          objective:
            "verify-runtime-evidence",

          question:
            "What runtime evidence is currently available for CouncilRuntime?",

          checkpoint:
            "MCK-PRODUCTION-DEMAND-INTEGRATION-001",
        },

        timestamp: 1,
      },
    ],
  };
}


it(
  "runs autonomous demand from Awareness through Candidate, Intent Queue, and Council WorkLoop",
  async () => {
    while (
      councilWorkIntentQueue.size() > 0
    ) {
      await councilWorkIntentQueue.getNextIntent();
    }

    const context =
      createTestSecurityContext();

    securityContextManager.setContext(
      context,
    );

    const awarenessSignal =
      new IntegrationAwarenessSignal(
        createIntegrationDemandSurface(),
      );

    const producer =
      new StrategicAwarenessDemandProducer(
        awarenessSignal,
        new ProductionDemandFormationBoundary(),
        councilWorkIntentQueue,
      );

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
      councilWorkIntentQueue.size(),
    ).toBe(0);
  },
);

it(
    "completes lifecycle when Council Work completes",
    async () => {
        const source: CouncilWorkIntentSource = {
            getNextIntent: vi.fn()
                .mockResolvedValue(createIntent()),
        };

        const securityContext = {
            contextId: "lifecycle-completed-001",
            authentication: {
                status: "AUTHENTICATED",
            },
            session: {
                status: "ACTIVE",
            },
            status: "VALID",
            authorization: {
                capabilities: ["EVIDENCE_READ"],
            },
        } as never;

        vi.spyOn(
            securityContextManager,
            "getContext",
        ).mockReturnValue(securityContext);

        vi.spyOn(
            councilWorkLoop,
            "invoke",
        ).mockResolvedValue({
            kind: "COUNCIL_WORK",
            workId: "genesis-integration-001",
            status: "COMPLETED",
            iterations: [],
            finalResponse: null,
        });

        const {
            CouncilWorkLifecycleRuntime,
        } = await import("../CouncilWorkLifecycleRuntime");

        const lifecycle =
            new CouncilWorkLifecycleRuntime();

        const activation =
            new CouncilAutonomousActivation(
                source,
                lifecycle,
            );

        const result =
            await activation.activateNext();

        expect(result.activated).toBe(true);

        expect(
            lifecycle.get("genesis-integration-001")?.state,
        ).toBe("COMPLETED");
    },
);


it(
    "blocks lifecycle when Council Work returns BLOCKED",
    async () => {
        const source: CouncilWorkIntentSource = {
            getNextIntent: vi.fn()
                .mockResolvedValue(createIntent()),
        };

        const securityContext = {
            contextId: "lifecycle-blocked-001",
            authentication: {
                status: "AUTHENTICATED",
            },
            session: {
                status: "ACTIVE",
            },
            status: "VALID",
            authorization: {
                capabilities: ["EVIDENCE_READ"],
            },
        } as never;

        vi.spyOn(
            securityContextManager,
            "getContext",
        ).mockReturnValue(securityContext);

        vi.spyOn(
            councilWorkLoop,
            "invoke",
        ).mockResolvedValue({
            kind: "COUNCIL_WORK",
            workId: "genesis-integration-001",
            status: "BLOCKED",
            iterations: [],
            finalResponse: null,
            failure: {
                code: "DAILY_WORK_FAILED",
                message: "evidence unavailable",
                iterationIndex: 0,
            },
        });

        const {
            CouncilWorkLifecycleRuntime,
        } = await import("../CouncilWorkLifecycleRuntime");

        const lifecycle =
            new CouncilWorkLifecycleRuntime();

        const activation =
            new CouncilAutonomousActivation(
                source,
                lifecycle,
            );

        const result =
            await activation.activateNext();

        expect(result.activated).toBe(true);

        expect(
            lifecycle.get("genesis-integration-001")?.state,
        ).toBe("BLOCKED");

        expect(
            lifecycle.get("genesis-integration-001")?.blockedReason,
        ).toBe("evidence unavailable");
    },
);


it(
    "blocks lifecycle and rethrows when Council Work throws",
    async () => {
        const source: CouncilWorkIntentSource = {
            getNextIntent: vi.fn()
                .mockResolvedValue(createIntent()),
        };

        const securityContext = {
            contextId: "lifecycle-error-001",
            authentication: {
                status: "AUTHENTICATED",
            },
            session: {
                status: "ACTIVE",
            },
            status: "VALID",
            authorization: {
                capabilities: ["EVIDENCE_READ"],
            },
        } as never;

        vi.spyOn(
            securityContextManager,
            "getContext",
        ).mockReturnValue(securityContext);

        vi.spyOn(
            councilWorkLoop,
            "invoke",
        ).mockRejectedValue(
            new Error("Council Work execution failed"),
        );

        const {
            CouncilWorkLifecycleRuntime,
        } = await import("../CouncilWorkLifecycleRuntime");

        const lifecycle =
            new CouncilWorkLifecycleRuntime();

        const activation =
            new CouncilAutonomousActivation(
                source,
                lifecycle,
            );

        await expect(
            activation.activateNext(),
        ).rejects.toThrow(
            "Council Work execution failed",
        );

        expect(
            lifecycle.get("genesis-integration-001")?.state,
        ).toBe("BLOCKED");

        expect(
            lifecycle.get("genesis-integration-001")?.blockedReason,
        ).toBe("Council Work execution failed");
    },
);
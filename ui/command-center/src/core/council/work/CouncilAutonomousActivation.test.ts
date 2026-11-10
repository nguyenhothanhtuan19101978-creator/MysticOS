import {
  describe,
  expect,
  it,
  beforeEach,
  vi,
} from "vitest";

import {
  CouncilAutonomousActivation,
} from "./CouncilAutonomousActivation";

import {
  securityContextManager,
} from "../../security/context/SecurityContextManager";

import {
  createTestSecurityContext,
} from "../../security/context/__tests__/createTestSecurityContext";

import {
  bootCommunication,
} from "../../kernel/boot/bootCommunication";

import {
  CouncilWorkIntentQueue,
} from "./CouncilWorkIntentSource";

import {
  councilAutonomousActivation,
} from "./CouncilAutonomousActivation";

import {
  CouncilWorkLifecycleRuntime,
} from "./CouncilWorkLifecycleRuntime";

describe(
  "Council Autonomous Activation",
  () => {

    beforeEach(async () => {
      securityContextManager.clearContext();
      await bootCommunication();
    });

    it(
      "fails closed when no security context exists",
      async () => {

        const result =
          await councilAutonomousActivation.activate({
            requester:
              "COUNCIL-AUTONOMOUS-ACTIVATION-TEST",

            workId:
              "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-DENY-001",

            objective:
              "Prove autonomous Council activation requires security.",

            question:
              "Can Council autonomous activation start without a security context?",

            checkpoint:
              "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-DENY-001",

            securityContext:
              createTestSecurityContext(),
          });

        expect(
          result.activated,
        ).toBe(false);

        expect(
          result.result,
        ).toBeNull();

        expect(
          result.reason,
        ).toContain(
          "no security context",
        );
      },
    );

    it(
      "uses the authoritative security context and records Council Work lifecycle",
      async () => {

        const context =
          createTestSecurityContext();

        securityContextManager.setContext(
          context,
        );

        const lifecycle =
          new CouncilWorkLifecycleRuntime();

        const workLoop = {
          invoke: vi.fn(async (request: { workId: string; securityContext: unknown }) => ({
            kind: "COUNCIL_WORK" as const,
            workId: request.workId,
            status: "COMPLETED" as const,
            iterations: [],
            finalResponse: null,
          })),
        };

        const activation =
          new CouncilAutonomousActivation(
            undefined,
            lifecycle,
            workLoop as never,
          );

        const workId =
          "MCK-COUNCIL-AUTONOMOUS-ACTIVATION-001";

        const result =
          await activation.activate({
            requester:
              "COUNCIL-AUTONOMOUS-ACTIVATION-TEST",

            workId,

            objective:
              "Prove autonomous Council activation delegates to the Council Work loop.",

            question:
              "Does autonomous Council activation delegate the validated request to Council Work?",

            checkpoint:
              workId,

            securityContext:
              context,

            maxIterations:
              1,
          });

        expect(workLoop.invoke).toHaveBeenCalledTimes(1);
        expect(workLoop.invoke).toHaveBeenCalledWith(expect.objectContaining({
          workId,
          securityContext: context,
        }));

        expect(
          result.activated,
        ).toBe(true);

        expect(
          result.result,
        ).not.toBeNull();

        expect(
          result.result?.kind,
        ).toBe(
          "COUNCIL_WORK",
        );

        expect(
          result.result?.workId,
        ).toBe(
          workId,
        );

        const lifecycleState =
          lifecycle.get(workId);

        expect(
          lifecycleState,
        ).not.toBeNull();

        expect(
          lifecycleState?.state,
        ).toBe(
          result.result?.status === "COMPLETED"
            ? "COMPLETED"
            : "BLOCKED",
        );

        expect(
          lifecycleState?.updatedAt,
        ).toEqual(
          expect.any(String),
        );
      },
    );

    it(
      "autonomously consumes a producer-published intent and enters the Council Work loop",
      async () => {

        const context =
          createTestSecurityContext();

        securityContextManager.setContext(
          context,
        );

        const intentQueue =
          new CouncilWorkIntentQueue();

        const lifecycle =
          new CouncilWorkLifecycleRuntime();

        const workLoop = {
          invoke: vi.fn(async (request: { workId: string }) => ({
            kind: "COUNCIL_WORK" as const,
            workId: request.workId,
            status: "COMPLETED" as const,
            iterations: [],
            finalResponse: null,
          })),
        };

        const activation =
          new CouncilAutonomousActivation(
            intentQueue,
            lifecycle,
            workLoop as never,
          );

        const workId =
          "MCK-COUNCIL-AUTONOMOUS-WORK-001";

        intentQueue.publish({
          intentId:
            workId,

          requester:
            "COUNCIL-AUTONOMOUS-PRODUCER",

          objective:
            "Prove Council can autonomously consume published work.",

          question:
            "Can Council obtain work from the producer without a user invoking GET_BICANH_COUNCIL_WORK?",

          checkpoint:
            workId,
        });

        const result =
          await activation.activateNext();

        expect(workLoop.invoke).toHaveBeenCalledTimes(1);
        expect(workLoop.invoke).toHaveBeenCalledWith(expect.objectContaining({
          workId,
          securityContext: context,
        }));

        expect(
          result.activated,
        ).toBe(true);

        expect(
          result.result,
        ).not.toBeNull();

        expect(
          result.result?.kind,
        ).toBe(
          "COUNCIL_WORK",
        );

        expect(
          result.result?.workId,
        ).toBe(
          workId,
        );

        expect(
          intentQueue.size(),
        ).toBe(0);

        const lifecycleState =
          lifecycle.get(workId);

        expect(
          lifecycleState,
        ).not.toBeNull();

        expect(
          lifecycleState?.state,
        ).toBe(
          result.result?.status === "COMPLETED"
            ? "COMPLETED"
            : "BLOCKED",
        );
      },
    );
    it(
      "queues a pending checkpoint only after validating current security context",
      async () => {
        const context = createTestSecurityContext();
        securityContextManager.setContext(context);

        const intentQueue = new CouncilWorkIntentQueue();
        const resumeIntent = {
          intentId: "CHECKPOINT-RESUME-001",
          requester: "COUNCIL-CHECKPOINT-RECOVERY",
          objective: "Resume interrupted Council work",
          question: "Can the persisted checkpoint be safely replayed?",
          checkpoint: "CHECKPOINT-RESUME-001",
          resource: "http://localhost:5173/evidence/checkpoint.txt",
          resumeRootWorkId: "ROOT-CHECKPOINT-001",
        };
        const workLoop = {
          getPendingCheckpointIntent: vi.fn(async () => resumeIntent),
        };

        const activation = new CouncilAutonomousActivation(
          intentQueue,
          new CouncilWorkLifecycleRuntime(),
          workLoop as never,
        );

        await expect(activation.enqueuePendingCheckpointIntent()).resolves.toEqual({
          queued: true,
          reason: "Pending checkpoint re-entered the Council intent queue",
        });

        expect(workLoop.getPendingCheckpointIntent).toHaveBeenCalledTimes(1);
        await expect(intentQueue.getNextIntent()).resolves.toEqual(resumeIntent);

        // A security-context refresh cannot requeue the active checkpoint in
        // the same runtime and duplicate work that is already executing.
        await expect(activation.enqueuePendingCheckpointIntent()).resolves.toEqual({
          queued: false,
          reason: "Checkpoint already queued or handled during this runtime session",
        });
        expect(workLoop.getPendingCheckpointIntent).toHaveBeenCalledTimes(2);
        expect(intentQueue.size()).toBe(0);
      },
    );

    it(
      "allows a subsequent continuation from the same root work",
      async () => {
        securityContextManager.setContext(createTestSecurityContext());

        const intentQueue = new CouncilWorkIntentQueue();
        const firstIntent = {
          intentId: "ROOT-CHECKPOINT-001/inspect-reality",
          requester: "COUNCIL-CHECKPOINT-RECOVERY",
          objective: "Inspect Reality",
          question: "What changed?",
          checkpoint: "CHECKPOINT-001",
          resumeRootWorkId: "ROOT-CHECKPOINT-001",
        };
        const secondIntent = {
          ...firstIntent,
          intentId: "ROOT-CHECKPOINT-001/acquire-evidence",
          objective: "Acquire authoritative evidence",
          question: "What evidence is missing?",
        };
        const workLoop = {
          getPendingCheckpointIntent: vi.fn()
            .mockResolvedValueOnce(firstIntent)
            .mockResolvedValueOnce(secondIntent),
        };

        const activation = new CouncilAutonomousActivation(
          intentQueue,
          new CouncilWorkLifecycleRuntime(),
          workLoop as never,
        );

        await expect(activation.enqueuePendingCheckpointIntent()).resolves.toMatchObject({
          queued: true,
        });
        await expect(intentQueue.getNextIntent()).resolves.toEqual(firstIntent);

        await expect(activation.enqueuePendingCheckpointIntent()).resolves.toMatchObject({
          queued: true,
        });
        await expect(intentQueue.getNextIntent()).resolves.toEqual(secondIntent);
        expect(workLoop.getPendingCheckpointIntent).toHaveBeenCalledTimes(2);
      },
    );

    it(
      "revalidates security context immediately before publishing a loaded checkpoint",
      async () => {
        securityContextManager.setContext(createTestSecurityContext());

        const intentQueue = new CouncilWorkIntentQueue();
        const workLoop = {
          getPendingCheckpointIntent: vi.fn(async () => {
            // Simulate a revoke/clear while checkpoint storage is being read.
            securityContextManager.clearContext();
            return {
              intentId: "CHECKPOINT-REVOKED-DURING-READ",
              requester: "COUNCIL",
              objective: "Resume valid work",
              question: "Is the current context still valid?",
              checkpoint: "CHECKPOINT-REVOKED-DURING-READ",
            };
          }),
        };

        const activation = new CouncilAutonomousActivation(
          intentQueue,
          new CouncilWorkLifecycleRuntime(),
          workLoop as never,
        );

        const result = await activation.enqueuePendingCheckpointIntent();

        expect(result.queued).toBe(false);
        expect(result.reason).toContain("no security context");
        expect(workLoop.getPendingCheckpointIntent).toHaveBeenCalledTimes(1);
        expect(intentQueue.size()).toBe(0);
      },
    );

    it(
      "does not read or publish a checkpoint when current security validation fails",
      async () => {
        securityContextManager.clearContext();

        const intentQueue = new CouncilWorkIntentQueue();
        const workLoop = {
          getPendingCheckpointIntent: vi.fn(async () => ({
            intentId: "MUST-NOT-QUEUE",
            requester: "COUNCIL",
            objective: "Resume work",
            question: "Is this safe?",
            checkpoint: "MUST-NOT-QUEUE",
          })),
        };

        const activation = new CouncilAutonomousActivation(
          intentQueue,
          new CouncilWorkLifecycleRuntime(),
          workLoop as never,
        );

        const result = await activation.enqueuePendingCheckpointIntent();

        expect(result.queued).toBe(false);
        expect(result.reason).toContain("no security context");
        expect(workLoop.getPendingCheckpointIntent).not.toHaveBeenCalled();
        expect(intentQueue.size()).toBe(0);
      },
    );

    it("fences a stale worker after a blocked provider call when lease renewal is rejected", async () => {
      securityContextManager.setContext(createTestSecurityContext());
      let reclaimed = false;
      let releaseProvider!: () => void;
      const providerBlocked = new Promise<void>((resolve) => { releaseProvider = resolve; });
      const claim = {
        intent: {
          intentId: "LEASE-FENCE-INTENT-001",
          requester: "COUNCIL-LEASE-FENCE-TEST",
          objective: "Exercise stale worker fencing",
          question: "Can a worker continue after losing its lease?",
          checkpoint: "LEASE-FENCE-001",
        },
        ownerId: "worker-a",
        claimToken: "claim-a",
      };
      const competingClaim = { ...claim, ownerId: "worker-b", claimToken: "claim-b" };
      const source = {
        claimNext: vi.fn(async () => reclaimed ? competingClaim : claim),
        renew: vi.fn(async () => { reclaimed = true; return false; }),
        acknowledge: vi.fn(async () => true),
        release: vi.fn(async () => true),
      };
      const workLoop = {
        invoke: vi.fn(async (request: { assertExecutionLease?: () => void }) => {
          await providerBlocked;
          request.assertExecutionLease?.();
          return {
            kind: "COUNCIL_WORK",
            workId: claim.intent.intentId,
            status: "COMPLETED",
            iterations: [],
            finalResponse: null,
          };
        }),
      };
      const activation = new CouncilAutonomousActivation(
        source as never,
        new CouncilWorkLifecycleRuntime(),
        workLoop as never,
        { claimLeaseMs: 30, renewalIntervalMs: 5 },
      );

      const activationPromise = activation.activateNext();
      await vi.waitFor(() => expect(workLoop.invoke).toHaveBeenCalledTimes(1));
      await new Promise((resolve) => setTimeout(resolve, 15));

      await expect(source.claimNext()).resolves.toEqual(competingClaim);
      releaseProvider();

      await expect(activationPromise).rejects.toMatchObject({
        name: "CouncilWorkLeaseLostError",
      });
      expect(source.acknowledge).not.toHaveBeenCalled();
      expect(source.release).not.toHaveBeenCalled();
    });

    it("preserves completed work when durable acknowledgement throws", async () => {
      securityContextManager.setContext(createTestSecurityContext());
      const claim = {
        intent: {
          intentId: "ACK-FAIL-INTENT-001",
          requester: "COUNCIL-ACK-FAIL-TEST",
          objective: "Complete work before ack failure",
          question: "Does ack failure release completed work?",
          checkpoint: "ACK-FAIL-001",
        },
        ownerId: "worker-a",
        claimToken: "claim-ack-fail",
      };
      const source = {
        claimNext: vi.fn(async () => claim),
        renew: vi.fn(async () => true),
        acknowledge: vi.fn(async () => { throw new Error("IndexedDB acknowledgement failed"); }),
        release: vi.fn(async () => true),
      };
      const completed = {
        kind: "COUNCIL_WORK" as const,
        workId: claim.intent.intentId,
        status: "COMPLETED" as const,
        iterations: [],
        finalResponse: null,
      };
      const workLoop = { invoke: vi.fn(async () => completed) };
      const activation = new CouncilAutonomousActivation(
        source as never,
        new CouncilWorkLifecycleRuntime(),
        workLoop as never,
      );

      const result = await activation.activateNext();

      expect(result.activated).toBe(true);
      expect(result.result).toEqual(completed);
      expect(result.reason).toContain("acknowledgement is pending recovery");
      expect(source.acknowledge).toHaveBeenCalledTimes(1);
      expect(source.release).not.toHaveBeenCalled();
    });
  },
);
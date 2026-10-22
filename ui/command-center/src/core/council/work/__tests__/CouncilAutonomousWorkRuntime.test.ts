import { beforeEach, describe, expect, it, vi } from "vitest";

import {
    CouncilAutonomousWorkRuntime,
} from "../CouncilAutonomousWorkRuntime";

import {
    CouncilAutonomousActivation,
} from "../CouncilAutonomousActivation";

import {
    CouncilWorkLifecycleRuntime,
} from "../CouncilWorkLifecycleRuntime";

import {
    securityContextManager,
} from "../../../security/context/SecurityContextManager";

import {
    createTestSecurityContext,
} from "../../../security/context/__tests__/createTestSecurityContext";

import {
    CouncilWorkIntentQueue,
    type CouncilWorkIntent,
} from "../CouncilWorkIntentSource";

function createIntent(intentId: string): CouncilWorkIntent {
    return {
        intentId,
        requester: "strategic-awareness",
        objective: "Test autonomous Council work",
        question: "Can Council autonomously consume this intent?",
        checkpoint: "runtime-test-checkpoint",
    };
}

async function flushRuntime(): Promise<void> {
    await new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
    });
}

describe("CouncilAutonomousWorkRuntime", () => {
    beforeEach(() => {
        vi.restoreAllMocks();
        securityContextManager.clearContext();
    });

    it("automatically consumes an intent already present when runtime starts", async () => {
        const intentSource = new CouncilWorkIntentQueue();

        const activateNext = vi.fn(async () => {
            const intent = await intentSource.getNextIntent();

            expect(intent).not.toBeNull();

            return {
                activated: true,
                reason: "Council autonomous work activated from intent",
                result: {
                    status: "COMPLETED" as const,
                    workId: intent!.intentId,
                },
            };
        });

        const activation = {
            activateNext,
        };

        intentSource.publish(createIntent("RUNTIME-001"));

        const runtime = new CouncilAutonomousWorkRuntime({
            intentSource,
            activation: activation as never,
        });

        runtime.start();

        await flushRuntime();

        expect(activateNext).toHaveBeenCalledTimes(1);
        expect(intentSource.size()).toBe(0);
        expect(runtime.isRunning()).toBe(true);

        runtime.stop();
    });

    it("automatically wakes when a new intent is published after runtime starts", async () => {
        const intentSource = new CouncilWorkIntentQueue();

        const activateNext = vi.fn(async () => {
            const intent = await intentSource.getNextIntent();

            expect(intent).not.toBeNull();

            return {
                activated: true,
                reason: "Council autonomous work activated from intent",
                result: {
                    status: "COMPLETED" as const,
                    workId: intent!.intentId,
                },
            };
        });

        const activation = {
            activateNext,
        };

        const runtime = new CouncilAutonomousWorkRuntime({
            intentSource,
            activation: activation as never,
        });

        runtime.start();

        expect(activateNext).not.toHaveBeenCalled();

        intentSource.publish(createIntent("RUNTIME-002"));

        await flushRuntime();

        expect(activateNext).toHaveBeenCalledTimes(1);
        expect(intentSource.size()).toBe(0);

        runtime.stop();
    });

    it("retries checkpoint recovery when a fresh SecurityContext is installed after runtime start", async () => {
        const intentSource = new CouncilWorkIntentQueue();
        const pendingIntent = createIntent("CHECKPOINT-RESUME-RUNTIME-001");

        const workLoop = {
            getPendingCheckpointIntent: vi.fn(async () => pendingIntent),
            invoke: vi.fn(async (request: { workId: string }) => ({
                kind: "COUNCIL_WORK" as const,
                workId: request.workId,
                status: "COMPLETED" as const,
                iterations: [],
                finalResponse: null,
            })),
        };

        const activation = new CouncilAutonomousActivation(
            intentSource,
            new CouncilWorkLifecycleRuntime(),
            workLoop as never,
        );

        const runtime = new CouncilAutonomousWorkRuntime({
            intentSource,
            activation,
        });

        runtime.start();
        await flushRuntime();

        // With no current context, recovery must not even read the checkpoint.
        expect(workLoop.getPendingCheckpointIntent).not.toHaveBeenCalled();
        expect(intentSource.size()).toBe(0);

        securityContextManager.setContext(createTestSecurityContext());
        await flushRuntime();
        await flushRuntime();

        expect(workLoop.getPendingCheckpointIntent).toHaveBeenCalledTimes(1);
        expect(workLoop.invoke).toHaveBeenCalledTimes(1);
        expect(intentSource.size()).toBe(0);

        runtime.stop();
    });

    it("does not consume an intent when activation is denied", async () => {
        const intentSource = new CouncilWorkIntentQueue();

        const activateNext = vi.fn(async () => {
            return {
                activated: false,
                reason:
                    "Council autonomous activation denied: no security context",
                result: null,
            };
        });

        const activation = {
            activateNext,
        };

        intentSource.publish(createIntent("RUNTIME-003"));

        const runtime = new CouncilAutonomousWorkRuntime({
            intentSource,
            activation: activation as never,
        });

        runtime.start();

        await flushRuntime();

        expect(activateNext).toHaveBeenCalledTimes(1);
        expect(intentSource.size()).toBe(1);

        runtime.stop();
    });
});
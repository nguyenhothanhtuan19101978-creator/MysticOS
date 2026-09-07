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
            success: true,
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
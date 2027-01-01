import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import {
    RuntimeSelfHealingEngine,
} from "./RuntimeSelfHealingEngine";

import {
    RuntimeRegistry,
} from "./RuntimeRegistry";

import type {
    RuntimeInstance,
} from "./RuntimeTypes";

import {
    createSecurityContext,
} from "../security/context/SecurityContext";

import {
    securityContextManager,
} from "../security/context/SecurityContextManager";

import {
    founderAuthenticationActivation,
} from "../security/authentication/FounderAuthenticationActivation";

import {
    securityGovernanceDecisionService,
} from "../security/governance/SecurityGovernanceDecisionService";

import type {
    FounderAuthenticationAssertion,
} from "../security/authentication/FounderAuthenticationSource";



function createRuntime(
    id = "TEST-HEALING-RUNTIME"
): RuntimeInstance {

    return {
        descriptor: {
            id,
            name: "Test Healing Runtime",
            version: "1.0.0",
            dependencies: [],
            priority: 1,
            autoStart: true,
            enabled: true,
            state: "ERROR",
        },

        initialize: vi.fn(
            async () => undefined
        ),

        start: vi.fn(
            async () => undefined
        ),

        stop: vi.fn(
            async () => undefined
        ),

        dispose: vi.fn(
            async () => undefined
        ),
    };
}



function createErrorReport(
    runtime: RuntimeInstance
) {
    return {
        id: runtime.descriptor.id,
        name: runtime.descriptor.name,
        version: runtime.descriptor.version,
        state: "ERROR" as const,
        healthy: false,
        status: "ERROR" as const,
        enabled: runtime.descriptor.enabled,
        autoStart: runtime.descriptor.autoStart,
        checkedAt: Date.now(),
    };
}



function createAuthenticatedFounderContext() {

    const context =
        createSecurityContext({
            id: "FOUNDER-001",
            type: "FOUNDER",
            name: "System Founder",
            source: "test",
            verified: true,
            createdAt: Date.now(),
        });

    const assertion:
        FounderAuthenticationAssertion = {
            authenticated: true,
            provider: "SECONDARY",
            identityId: "FOUNDER-001",
            authenticatedAt: Date.now(),
            reason: "Test trusted Founder authentication",
        };

    const result =
        founderAuthenticationActivation
            .activateFromAuthentication(
                context,
                assertion
            );

    expect(result.success).toBe(true);

    result.context.authorization.capabilities = [
        "EVIDENCE_READ",
        "MACHINE_INTERVENTION",
    ];

    securityContextManager.setContext(
        result.context
    );

    return result.context;
}



afterEach(() => {
    securityContextManager.clearContext();
});



describe(
    "RuntimeSelfHealingEngine security boundary",
    () => {

        it(
            "blocks runtime restart when security context is missing",
            async () => {

                securityContextManager.clearContext();

                const registry =
                    new RuntimeRegistry();

                const runtime =
                    createRuntime();

                registry.register(
                    runtime
                );

                const restartSpy =
                    vi.spyOn(
                        registry,
                        "restart"
                    );

                const engine =
                    new RuntimeSelfHealingEngine(
                        registry
                    );

                const result =
                    await engine.heal([
                        createErrorReport(
                            runtime
                        ),
                    ]);

                expect(
                    restartSpy
                ).not.toHaveBeenCalled();

                expect(
                    result[0].status
                ).toBe("SKIPPED");

                expect(
                    result[0].reason
                ).toMatch(
                    /security context/i
                );
            }
        );



        it(
            "blocks machine intervention and creates Founder governance review",
            async () => {

                createAuthenticatedFounderContext();

                const registry =
                    new RuntimeRegistry();

                const runtime =
                    createRuntime(
                        "TEST-GOVERNANCE-RUNTIME"
                    );

                registry.register(
                    runtime
                );

                const restartSpy =
                    vi.spyOn(
                        registry,
                        "restart"
                    );

                const engine =
                    new RuntimeSelfHealingEngine(
                        registry
                    );

                const result =
                    await engine.heal([
                        createErrorReport(
                            runtime
                        ),
                    ]);

                expect(
                    restartSpy
                ).not.toHaveBeenCalled();

                expect(
                    result[0].status
                ).toBe("SKIPPED");

                expect(
                    result[0].governanceDecisionId
                ).toBeTruthy();

                expect(
                    result[0].reason
                ).toMatch(
                    /Founder governance review/i
                );

                const governanceDecision =
                    securityGovernanceDecisionService
                        .getDecision(
                            result[0]
                                .governanceDecisionId!
                        );

                expect(
                    governanceDecision
                ).not.toBeNull();

                expect(
                    governanceDecision!.status
                ).toBe("DEFERRED");
            }
        );



        it(
            "does not restart a runtime when a caller resubmits its pending Founder review reference",
            async () => {
                createAuthenticatedFounderContext();

                const registry = new RuntimeRegistry();
                const runtime = createRuntime("TEST-PENDING-GOVERNANCE-RUNTIME");
                registry.register(runtime);

                const restartSpy = vi.spyOn(registry, "restart");
                const engine = new RuntimeSelfHealingEngine(registry);

                const firstResult = await engine.heal([
                    createErrorReport(runtime),
                ]);
                const governanceDecisionId = firstResult[0].governanceDecisionId;

                expect(firstResult[0].status).toBe("SKIPPED");
                expect(governanceDecisionId).toBeTruthy();
                expect(restartSpy).not.toHaveBeenCalled();
                expect(
                    securityGovernanceDecisionService.getDecision(governanceDecisionId!)?.status,
                ).toBe("DEFERRED");

                const secondResult = await engine.heal(
                    [createErrorReport(runtime)],
                    governanceDecisionId,
                );

                expect(restartSpy).not.toHaveBeenCalled();
                expect(secondResult[0].status).toBe("SKIPPED");
                expect(secondResult[0].reason).toMatch(/Founder governance review/i);
                expect(
                    securityGovernanceDecisionService.getDecision(governanceDecisionId!)?.status,
                ).toBe("DEFERRED");
            },
        );

    }
);
it(
    "does not treat a pending review reference as approval for another runtime",
    async () => {
        createAuthenticatedFounderContext();

        const registry = new RuntimeRegistry();
        const runtimeA = createRuntime("TEST-GOVERNANCE-RUNTIME-A");
        const runtimeB = createRuntime("TEST-GOVERNANCE-RUNTIME-B");
        registry.register(runtimeA);
        registry.register(runtimeB);

        const restartSpy = vi.spyOn(registry, "restart");
        const engine = new RuntimeSelfHealingEngine(registry);

        const firstResult = await engine.heal([createErrorReport(runtimeA)]);
        const governanceDecisionId = firstResult[0].governanceDecisionId;

        expect(governanceDecisionId).toBeTruthy();
        expect(
            securityGovernanceDecisionService.getDecision(governanceDecisionId!)?.status,
        ).toBe("DEFERRED");

        const secondResult = await engine.heal(
            [createErrorReport(runtimeB)],
            governanceDecisionId,
        );

        expect(restartSpy).not.toHaveBeenCalled();
        expect(secondResult[0].status).toBe("SKIPPED");
        expect(secondResult[0].reason).toMatch(/governance/i);
        expect(
            securityGovernanceDecisionService.getDecision(governanceDecisionId!)?.status,
        ).toBe("DEFERRED");
    },
);

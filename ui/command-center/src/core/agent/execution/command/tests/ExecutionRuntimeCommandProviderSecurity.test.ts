import {
    afterEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";


import {
    createSecurityContext,
} from "../../../../security/context/SecurityContext";


import {
    securityContextManager,
} from "../../../../security/context/SecurityContextManager";


import {
    securityGovernanceDecisionService,
} from "../../../../security/governance/SecurityGovernanceDecisionService";


import {
    ExecutionRuntimeCommandHandler,
} from "../ExecutionRuntimeCommandHandler";


import {
    ExecutionRuntimeCommandProvider,
} from "../ExecutionRuntimeCommandProvider";


describe(
    "MCK-SECURITY-FOUNDATION-001.17 Execution Runtime Command Security Boundary",
    () => {

        afterEach(
            () => {

                securityContextManager.clearContext();

                vi.restoreAllMocks();

            }
        );


        const createContext = (
            capabilities:
                string[]
        ) => {

            const context =
                createSecurityContext({

                    id:
                        "founder",

                    type:
                        "FOUNDER",

                    name:
                        "Founder",

                    source:
                        "test",

                    verified:
                        true,

                    createdAt:
                        Date.now(),

                });


            context.authentication.status =
                "AUTHENTICATED";

            context.authentication.provider =
                "ZALO";

            context.authentication.authenticatedAt =
                Date.now();


            context.session.status =
                "ACTIVE";

            context.session.sessionId =
                "execution-test";

            context.session.createdAt =
                Date.now();

            context.session.lastActiveAt =
                Date.now();


            context.status =
                "VALID";


            context.authorization.capabilities =
                capabilities as typeof context.authorization.capabilities;


            securityContextManager.setContext(
                context
            );


            return context;

        };


        const createProvider = () => {

            const handler =
                new ExecutionRuntimeCommandHandler();


            return {

                provider:
                    new ExecutionRuntimeCommandProvider(
                        handler
                    ),

                handler,

            };

        };


        it(
            "allows EXECUTE_RUNTIME_ACTION only with MACHINE_INTERVENTION and approved Founder governance",
            async () => {

                createContext([
                    "MACHINE_INTERVENTION"
                ]);


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                /*
                 * First attempt:
                 *
                 * Capability exists, but Founder governance
                 * has not yet approved the intervention.
                 */
                const pending =
                    await provider.execute({

                        commandId:
                            "command-001",

                        type:
                            "EXECUTE_RUNTIME_ACTION",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-001",

                    });


                expect(
                    pending.accepted
                ).toBe(false);


                expect(
                    pending.status
                ).toBe("BLOCKED");


                expect(
                    pending.error?.code
                ).toBe(
                    "SECURITY_ENFORCEMENT_DENIED"
                );


                expect(
                    pending.error?.governanceDecisionId
                ).toBeDefined();


                expect(
                    execute
                ).not.toHaveBeenCalled();


                /*
                 * Founder governance approval.
                 */
                const governanceDecisionId =
                    pending.error?.governanceDecisionId;


                const approved =
                    securityGovernanceDecisionService
                        .approveDecision(
                            governanceDecisionId!
                        );


                expect(
                    approved
                ).not.toBeNull();


                expect(
                    approved?.status
                ).toBe(
                    "APPROVED"
                );


                /*
                 * Second attempt:
                 *
                 * The caller supplies only the governance
                 * reference. SecurityEnforcementChain verifies
                 * the actual decision.
                 */
                const result =
                    await provider.execute({

                        commandId:
                            "command-001",

                        type:
                            "EXECUTE_RUNTIME_ACTION",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-001",

                        governanceDecisionId:
                            governanceDecisionId,

                    });


                expect(
                    result.accepted
                ).toBe(true);


                expect(
                    execute
                ).toHaveBeenCalledTimes(1);

            }
        );


        it(
            "blocks EXECUTE_RUNTIME_ACTION without MACHINE_INTERVENTION",
            async () => {

                createContext([
                    "MEMORY_READ"
                ]);


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const result =
                    await provider.execute({

                        commandId:
                            "command-002",

                        type:
                            "EXECUTE_RUNTIME_ACTION",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-002",

                    });


                expect(
                    result.accepted
                ).toBe(false);


                expect(
                    result.status
                ).toBe("BLOCKED");


                expect(
                    result.error?.code
                ).toBe(
                    "SECURITY_ENFORCEMENT_DENIED"
                );


                expect(
                    execute
                ).not.toHaveBeenCalled();

            }
        );


        it(
            "allows INSPECT_RUNTIME_STATE with MEMORY_READ",
            async () => {

                createContext([
                    "MEMORY_READ"
                ]);


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const result =
                    await provider.execute({

                        commandId:
                            "command-003",

                        type:
                            "INSPECT_RUNTIME_STATE",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-003",

                    });


                expect(
                    result.accepted
                ).toBe(true);


                expect(
                    execute
                ).toHaveBeenCalledTimes(1);

            }
        );


        it(
            "allows QUERY_RUNTIME_EVIDENCE with EVIDENCE_READ",
            async () => {

                createContext([
                    "EVIDENCE_READ"
                ]);


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const result =
                    await provider.execute({

                        commandId:
                            "command-004",

                        type:
                            "QUERY_RUNTIME_EVIDENCE",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-004",

                    });


                expect(
                    result.accepted
                ).toBe(true);


                expect(
                    execute
                ).toHaveBeenCalledTimes(1);

            }
        );


        it(
            "blocks an invalid security context before handler acceptance",
            async () => {

                const context =
                    createContext([
                        "MACHINE_INTERVENTION"
                    ]);


                context.status =
                    "INVALID";


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const result =
                    await provider.execute({

                        commandId:
                            "command-005",

                        type:
                            "EXECUTE_RUNTIME_ACTION",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-005",

                    });


                expect(
                    result.accepted
                ).toBe(false);


                expect(
                    result.status
                ).toBe("BLOCKED");


                expect(
                    execute
                ).not.toHaveBeenCalled();

            }
        );


        it(
            "blocks a revoked security context before handler acceptance",
            async () => {

                const context =
                    createContext([
                        "MACHINE_INTERVENTION"
                    ]);


                context.status =
                    "REVOKED";


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const result =
                    await provider.execute({

                        commandId:
                            "command-006",

                        type:
                            "EXECUTE_RUNTIME_ACTION",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-006",

                    });


                expect(
                    result.accepted
                ).toBe(false);


                expect(
                    result.status
                ).toBe("BLOCKED");


                expect(
                    execute
                ).not.toHaveBeenCalled();

            }
        );


        it(
            "does not authorize from a caller supplied identity",
            async () => {

                createContext([
                    "MEMORY_READ"
                ]);


                const {
                    provider,
                    handler
                } =
                    createProvider();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                /*
                 * Deliberately inject identity-looking data into
                 * payload. The Provider MUST NOT use it as identity.
                 */
                const result =
                    await provider.execute({

                        commandId:
                            "command-007",

                        type:
                            "EXECUTE_RUNTIME_ACTION",

                        source:
                            "security-boundary-test",

                        correlationId:
                            "correlation-007",

                        payload: {

                            identity: {

                                id:
                                    "founder",

                                type:
                                    "FOUNDER",

                            },

                            capabilities: [
                                "MACHINE_INTERVENTION"
                            ],

                        },

                    });


                expect(
                    result.accepted
                ).toBe(false);


                expect(
                    result.status
                ).toBe("BLOCKED");


                expect(
                    result.error?.code
                ).toBe(
                    "SECURITY_ENFORCEMENT_DENIED"
                );


                expect(
                    execute
                ).not.toHaveBeenCalled();

            }
        );

    }
);
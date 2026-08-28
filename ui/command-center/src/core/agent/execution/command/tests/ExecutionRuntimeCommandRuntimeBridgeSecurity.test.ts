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
    ExecutionRuntimeCommandHandler,
} from "../ExecutionRuntimeCommandHandler";

import {
    ExecutionRuntimeCommandProvider,
} from "../ExecutionRuntimeCommandProvider";

import {
    ExecutionRuntimeCommandRuntimeBridgeAdapter,
} from "../ExecutionRuntimeCommandRuntimeBridgeAdapter";


describe(
    "MCK-SECURITY-FOUNDATION-001.18 Execution Runtime Command Bridge Security Boundary",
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
                "bridge-security-test";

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


        const request = (
            commandId:
                string
        ) => ({

            commandId,

            type:
                "EXECUTE_RUNTIME_ACTION" as const,

            source:
                "bridge-security-test",

            correlationId:
                `correlation-${commandId}`,

        });


        it(
            "delegates to the security-bound provider",
            async () => {

                createContext([
                    "MACHINE_INTERVENTION",
                ]);


                const handler =
                    new ExecutionRuntimeCommandHandler();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const provider =
                    new ExecutionRuntimeCommandProvider(
                        handler
                    );


                const bridge =
                    new ExecutionRuntimeCommandRuntimeBridgeAdapter(
                        provider
                    );


                const result =
                    await bridge.execute(
                        request(
                            "bridge-001"
                        )
                    );


                expect(
                    result.accepted
                ).toBe(true);


                expect(
                    execute
                ).toHaveBeenCalledTimes(1);

            }
        );


        it(
            "does not bypass provider security enforcement",
            async () => {

                createContext([
                    "MEMORY_READ",
                ]);


                const handler =
                    new ExecutionRuntimeCommandHandler();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const provider =
                    new ExecutionRuntimeCommandProvider(
                        handler
                    );


                const bridge =
                    new ExecutionRuntimeCommandRuntimeBridgeAdapter(
                        provider
                    );


                const result =
                    await bridge.execute(
                        request(
                            "bridge-002"
                        )
                    );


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
            "blocks an invalid security context through the bridge",
            async () => {

                const context =
                    createContext([
                        "MACHINE_INTERVENTION",
                    ]);


                context.status =
                    "INVALID";


                const handler =
                    new ExecutionRuntimeCommandHandler();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const provider =
                    new ExecutionRuntimeCommandProvider(
                        handler
                    );


                const bridge =
                    new ExecutionRuntimeCommandRuntimeBridgeAdapter(
                        provider
                    );


                const result =
                    await bridge.execute(
                        request(
                            "bridge-003"
                        )
                    );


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
            "blocks a revoked security context through the bridge",
            async () => {

                const context =
                    createContext([
                        "MACHINE_INTERVENTION",
                    ]);


                context.status =
                    "REVOKED";


                const handler =
                    new ExecutionRuntimeCommandHandler();


                const execute =
                    vi.spyOn(
                        handler,
                        "execute"
                    );


                const provider =
                    new ExecutionRuntimeCommandProvider(
                        handler
                    );


                const bridge =
                    new ExecutionRuntimeCommandRuntimeBridgeAdapter(
                        provider
                    );


                const result =
                    await bridge.execute(
                        request(
                            "bridge-004"
                        )
                    );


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

    }
);

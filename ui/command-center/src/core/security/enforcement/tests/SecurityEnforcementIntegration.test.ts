
import {
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    securityEnforcementChain
} from "../SecurityEnforcementChain";

import {
    securityGovernanceDecisionService
} from "../../governance/SecurityGovernanceDecisionService";


describe(
    "MCK-SECURITY-FOUNDATION-001.13 Security Enforcement Integration Boundary",
    () => {


        const createValidContext = () => {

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
                "session-test";


            context.session.createdAt =
                Date.now();


            context.session.lastActiveAt =
                Date.now();


            context.status =
                "VALID";


            return context;

        };


        it(
            "denies the enforcement chain when context is missing",
            () => {

                const result =
                    securityEnforcementChain.enforce({

                        context:
                            null,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.stage
                ).toBe("INTEGRITY");

            }
        );


        it(
            "denies the enforcement chain for unauthenticated context",
            () => {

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


                const result =
                    securityEnforcementChain.enforce({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.stage
                ).toBe("INTEGRITY");

            }
        );


        it(
            "denies the enforcement chain for inactive session",
            () => {

                const context =
                    createValidContext();


                context.session.status =
                    "INACTIVE";


                const result =
                    securityEnforcementChain.enforce({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.stage
                ).toBe("INTEGRITY");

            }
        );


        it(
            "denies revoked context even when capability is granted",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


                context.status =
                    "REVOKED";


                const result =
                    securityEnforcementChain.enforce({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.stage
                ).toBe("INTEGRITY");

            }
        );


        it(
            "allows the enforcement chain when context and capability are valid",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


                const result =
                    securityEnforcementChain.enforce({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    result.allowed
                ).toBe(true);


                expect(
                    result.stage
                ).toBe("CAPABILITY");


                expect(
                    result.reason
                ).toBe(
                    "Authorization explicitly granted"
                );

            }
        );


        it(
            "denies capability access when capability is not explicitly granted",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [];


                const result =
                    securityEnforcementChain.enforce({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.stage
                ).toBe("CAPABILITY");


                expect(
                    result.reason
                ).toBe(
                    "Default deny: capability is not explicitly granted"
                );

            }
        );


        it(
            "denies machine intervention when governance approval is deferred",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "MACHINE_INTERVENTION"
                    ];


                const result =
                    securityEnforcementChain.enforce({

                        context,

                        capability:
                            "MACHINE_INTERVENTION",

                        resource:
                            "machine",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.stage
                ).toBe("GOVERNANCE");


                expect(
                    result.reason
                ).toBe(
                    "Awaiting Founder governance review"
                );

            }
        );


        it(
            "keeps machine intervention blocked when only a pending decision reference is supplied",
            () => {
                const context = createValidContext();
                context.authorization.capabilities = ["MACHINE_INTERVENTION"];

                const deferred = securityEnforcementChain.enforce({
                    context,
                    capability: "MACHINE_INTERVENTION",
                    resource: "machine",
                });

                expect(deferred.allowed).toBe(false);
                expect(deferred.stage).toBe("GOVERNANCE");
                expect(deferred.governanceDecisionId).toBeTruthy();

                const pendingDecision = securityGovernanceDecisionService.getDecision(
                    deferred.governanceDecisionId!,
                );
                expect(pendingDecision?.status).toBe("DEFERRED");

                const result = securityEnforcementChain.enforce({
                    context,
                    capability: "MACHINE_INTERVENTION",
                    resource: "machine",
                    governanceDecisionId: deferred.governanceDecisionId,
                });

                expect(result.allowed).toBe(false);
                expect(result.stage).toBe("GOVERNANCE");
                expect(result.reason).toBe("Awaiting Founder governance review");
                expect(pendingDecision?.status).toBe("DEFERRED");
            },
        );


    }
);

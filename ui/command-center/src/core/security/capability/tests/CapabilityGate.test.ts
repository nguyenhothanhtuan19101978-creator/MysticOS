import {
    describe,
    expect,
    it
} from "vitest";


import {
    createSecurityContext
} from "../../context/SecurityContext";


import {
    capabilityGate
} from "../CapabilityGate";


describe(
    "MCK-SECURITY-FOUNDATION-001.12 Capability Gate",
    () => {


        it(
            "denies missing security context",
            () => {

                const result =
                    capabilityGate.enforce({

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

            }
        );


        it(
            "denies capability that is not explicitly granted",
            () => {

                const context =
                    createSecurityContext({

                        id:
                            "founder-test",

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


                context.status =
                    "VALID";


                context.authentication.status =
                    "AUTHENTICATED";


                context.session.status =
                    "ACTIVE";


                const result =
                    capabilityGate.enforce({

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
                    result.contextId
                ).toBe(
                    context.contextId
                );


                expect(
                    result.identityId
                ).toBe(
                    "founder-test"
                );

            }
        );


        it(
            "allows explicitly granted capability",
            () => {

                const context =
                    createSecurityContext({

                        id:
                            "founder-test",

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


                context.status =
                    "VALID";


                context.authentication.status =
                    "AUTHENTICATED";


                context.session.status =
                    "ACTIVE";


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


                const result =
                    capabilityGate.enforce({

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
                    result.reason
                ).toBe(
                    "Authorization explicitly granted"
                );

            }
        );


        it(
            "does not allow Founder identity to bypass capability enforcement",
            () => {

                const context =
                    createSecurityContext({

                        id:
                            "founder-test",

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


                context.status =
                    "VALID";


                context.authentication.status =
                    "AUTHENTICATED";


                context.session.status =
                    "ACTIVE";


                context.authorization.capabilities =
                    [];


                const result =
                    capabilityGate.enforce({

                        context,

                        capability:
                            "MACHINE_INTERVENTION",

                        resource:
                            "machine",

                    });


                expect(
                    result.allowed
                ).toBe(false);

            }
        );


    }
);
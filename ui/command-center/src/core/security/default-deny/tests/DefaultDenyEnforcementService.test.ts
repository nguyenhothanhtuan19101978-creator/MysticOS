import {
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    defaultDenyEnforcementService
} from "../DefaultDenyEnforcementService";


describe(
    "MCK-SECURITY-FOUNDATION-001.11 Default-Deny Enforcement",
    () => {


        it(
            "denies when security context is missing",
            () => {

                const result =
                    defaultDenyEnforcementService.evaluate({

                        context:
                            null,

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


        it(
            "denies when capability is not explicitly granted",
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
                    defaultDenyEnforcementService.evaluate({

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
                    result.reason
                ).toContain(
                    "not explicitly granted"
                );

            }
        );


        it(
            "allows only when capability is explicitly granted",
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
                        "MACHINE_INTERVENTION"
                    ];


                const result =
                    defaultDenyEnforcementService.evaluate({

                        context,

                        capability:
                            "MACHINE_INTERVENTION",

                        resource:
                            "machine",

                    });


                expect(
                    result.allowed
                ).toBe(true);

            }
        );


        it(
            "denies ADVISORY_INVOKE when the capability is not explicitly granted",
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
                    defaultDenyEnforcementService.evaluate({

                        context,

                        capability:
                            "ADVISORY_INVOKE",

                        resource:
                            "jev-advisory",

                    });


                expect(
                    result.allowed
                ).toBe(false);


                expect(
                    result.reason
                ).toContain(
                    "not explicitly granted"
                );

            }
        );


        it(
            "allows ADVISORY_INVOKE only when explicitly granted",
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
                        "ADVISORY_INVOKE"
                    ];


                const result =
                    defaultDenyEnforcementService.evaluate({

                        context,

                        capability:
                            "ADVISORY_INVOKE",

                        resource:
                            "jev-advisory",

                    });


                expect(
                    result.allowed
                ).toBe(true);

            }
        );

    }
);

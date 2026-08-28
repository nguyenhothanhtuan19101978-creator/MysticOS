import {
describe,
expect,
it
} from "vitest";

import {
createSecurityContext
} from "../../context/SecurityContext";

import {
SecurityContextIntegrityGate
} from "../../context/integrity/SecurityContextIntegrityGate";

import {
capabilityGate
} from "../../capability/CapabilityGate";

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

            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(null);


            expect(
                integrity.allowed
            ).toBe(false);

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


            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(context);


            expect(
                integrity.allowed
            ).toBe(false);

        }
    );


    it(
        "denies the enforcement chain for inactive session",
        () => {

            const context =
                createValidContext();


            context.session.status =
                "INACTIVE";


            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(context);


            expect(
                integrity.allowed
            ).toBe(false);

        }
    );


    it(
        "denies the enforcement chain for revoked context",
        () => {

            const context =
                createValidContext();


            context.status =
                "REVOKED";


            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(context);


            expect(
                integrity.allowed
            ).toBe(false);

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


            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(context);


            expect(
                integrity.allowed
            ).toBe(true);


            const capability =
                capabilityGate.enforce({

                    context,

                    capability:
                        "COMMAND_EXECUTE",

                    resource:
                        "command",

                });


            expect(
                capability.allowed
            ).toBe(true);


            expect(
                capability.reason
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


            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(context);


            expect(
                integrity.allowed
            ).toBe(true);


            const capability =
                capabilityGate.enforce({

                    context,

                    capability:
                        "COMMAND_EXECUTE",

                    resource:
                        "command",

                });


            expect(
                capability.allowed
            ).toBe(false);

        }
    );


    it(
        "proves revoked context cannot use an otherwise granted capability",
        () => {

            const context =
                createValidContext();


            context.authorization.capabilities =
                [
                    "COMMAND_EXECUTE"
                ];


            context.status =
                "REVOKED";


            const integrityGate =
                new SecurityContextIntegrityGate();


            const integrity =
                integrityGate.check(context);


            expect(
                integrity.allowed
            ).toBe(false);


            const capability =
                capabilityGate.enforce({

                    context,

                    capability:
                        "COMMAND_EXECUTE",

                    resource:
                        "command",

                });


            expect(
                capability.allowed
            ).toBe(false);

        }
    );

}


);

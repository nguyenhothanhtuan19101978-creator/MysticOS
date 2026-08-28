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

import {
revocationService
} from "../RevocationService";

describe(
"MCK-SECURITY-FOUNDATION-001.14 Revocation Enforcement Integration",
() => {


    const createAuthorizedContext = () => {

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


        context.authorization.capabilities =
            [
                "COMMAND_EXECUTE"
            ];


        return context;

    };


    const expectRevocationDeniesCapability =
        (
            target:
                "CONTEXT" |
                "SESSION" |
                "IDENTITY"
        ) => {

            const context =
                createAuthorizedContext();


            const integrityGate =
                new SecurityContextIntegrityGate();


            const beforeIntegrity =
                integrityGate.check(
                    context
                );


            expect(
                beforeIntegrity.allowed
            ).toBe(true);


            const beforeCapability =
                capabilityGate.enforce({

                    context,

                    capability:
                        "COMMAND_EXECUTE",

                    resource:
                        "command",

                });


            expect(
                beforeCapability.allowed
            ).toBe(true);


            const revocation =
                revocationService.revoke({

                    context,

                    target,

                    reason:
                        `Test revocation: ${target}`,

                });


            expect(
                revocation.revoked
            ).toBe(true);


            expect(
                revocation.contextId
            ).toBe(
                context.contextId
            );


            const afterIntegrity =
                integrityGate.check(
                    context
                );


            expect(
                afterIntegrity.allowed
            ).toBe(false);


            const afterCapability =
                capabilityGate.enforce({

                    context,

                    capability:
                        "COMMAND_EXECUTE",

                    resource:
                        "command",

                });


            expect(
                afterCapability.allowed
            ).toBe(false);


            expect(
                context.authorization.capabilities
            ).toEqual([]);


        };


    it(
        "revokes CONTEXT and removes enforcement access",
        () => {

            expectRevocationDeniesCapability(
                "CONTEXT"
            );

        }
    );


    it(
        "revokes SESSION and removes enforcement access",
        () => {

            expectRevocationDeniesCapability(
                "SESSION"
            );

        }
    );


    it(
        "revokes IDENTITY and removes enforcement access",
        () => {

            expectRevocationDeniesCapability(
                "IDENTITY"
            );

        }
    );


    it(
        "denies revocation when context has no context id",
        () => {

            const context =
                createAuthorizedContext();


            context.contextId =
                "";


            const result =
                revocationService.revoke({

                    context,

                    target:
                        "CONTEXT",

                    reason:
                        "Invalid context test",

                });


            expect(
                result.revoked
            ).toBe(false);


            expect(
                result.contextId
            ).toBe("");

        }
    );


}


);

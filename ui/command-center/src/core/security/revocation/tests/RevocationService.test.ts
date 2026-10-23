import {
    describe,
    expect,
    it
} from "vitest";

import {
    createSecurityContext
} from "../../context/SecurityContext";

import {
    authorizationService
} from "../../authorization/AuthorizationService";

import {
    revocationService
} from "../RevocationService";


function createAuthorizedContext() {

    const context =
        createSecurityContext({

            id:
                "founder-001",

            type:
                "FOUNDER",

            name:
                "Founder",

            source:
                "system-founder-bootstrap",

            verified:
                true,

            createdAt:
                Date.now(),

        });


    context.status =
        "VALID";


    context.authentication = {

        status:
            "AUTHENTICATED",

        provider:
            "ZALO",

        authenticatedAt:
            Date.now(),

    };


    context.session = {

        sessionId:
            "session-001",

        status:
            "ACTIVE",

        createdAt:
            Date.now(),

        lastActiveAt:
            Date.now(),

    };


    context.authorization.capabilities =
        [
            "COMMAND_EXECUTE"
        ];


    return context;

}


describe(
    "MCK-SECURITY-FOUNDATION-001.7 Revocation Boundary",
    () => {


        it(
            "revokes the security context",
            () => {

                const context =
                    createAuthorizedContext();


                const result =
                    revocationService.revoke({

                        context,

                        target:
                            "CONTEXT",

                        reason:
                            "Security test revocation",

                    });


                expect(
                    result.revoked
                ).toBe(true);


                expect(
                    context.status
                ).toBe("REVOKED");


                expect(
                    context.authentication.status
                ).toBe("REVOKED");


                expect(
                    context.session.status
                ).toBe("REVOKED");


                expect(
                    context.authorization.capabilities
                ).toEqual([]);

            }
        );


        it(
            "revoked context cannot authorize a capability",
            () => {

                const context =
                    createAuthorizedContext();


                revocationService.revoke({

                    context,

                    target:
                        "CONTEXT",

                    reason:
                        "Authorization boundary test",

                });


                const result =
                    authorizationService.authorize({

                        context,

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
            "revoking a session invalidates authorization",
            () => {

                const context =
                    createAuthorizedContext();


                const before =
                    authorizationService.authorize({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    before.allowed
                ).toBe(true);


                revocationService.revoke({

                    context,

                    target:
                        "SESSION",

                    reason:
                        "Session revoked",

                });


                const after =
                    authorizationService.authorize({

                        context,

                        capability:
                            "COMMAND_EXECUTE",

                        resource:
                            "command",

                    });


                expect(
                    after.allowed
                ).toBe(false);


                expect(
                    context.session.status
                ).toBe("REVOKED");

            }
        );


    }
);
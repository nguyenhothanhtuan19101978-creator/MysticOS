import {
    describe,
    expect,
    it
} from "vitest";

import {
    authorizationService
} from "../AuthorizationService";

import {
    createSecurityContext
} from "../../context/SecurityContext";


function createValidContext() {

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


    return context;

}


describe(
    "MCK-SECURITY-FOUNDATION-001.6 Authorization Boundary",
    () => {


        it(
            "denies capability by default",
            () => {

                const context =
                    createValidContext();


                const result =
                    authorizationService.authorize({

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
                    "capability not granted"
                );

            }
        );


        it(
            "allows an explicitly granted capability",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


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
                ).toBe(true);

            }
        );


        it(
            "denies authorization when the session is inactive",
            () => {

                const context =
                    createValidContext();


                context.authorization.capabilities =
                    [
                        "COMMAND_EXECUTE"
                    ];


                context.session.status =
                    "INACTIVE";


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


    }
);
import {
    describe,
    expect,
    it
} from "vitest";


import {
    createSecurityContext
} from "../../../context/SecurityContext";

import {
    authenticationSecurityContextBridge
} from "../AuthenticationSecurityContextBridge";


describe(
    "MCK-SECURITY-FOUNDATION-001.4 Authentication → SecurityContext Bridge",
    () => {


        it(
            "projects successful authentication into SecurityContext",
            () => {

                const identity = {

                    id:
                        "FOUNDER-001",

                    type:
                        "FOUNDER" as const,

                    name:
                        "Founder",

                    source:
                        "system-founder-bootstrap",

                    verified:
                        true,

                    createdAt:
                        Date.now(),

                };


                const context =
                    createSecurityContext(
                        identity
                    );


                const authenticatedAt =
                    Date.now();


                const result =
                    authenticationSecurityContextBridge.apply(
                        context,
                        {

                            authenticated:
                                true,

                            provider:
                                "ZALO",

                            identityId:
                                "FOUNDER-001",

                            reason:
                                "Authentication successful",

                            authenticatedAt,

                        }
                    );


                expect(
                    result.authentication.status
                ).toBe(
                    "AUTHENTICATED"
                );


                expect(
                    result.authentication.provider
                ).toBe(
                    "ZALO"
                );


                expect(
                    result.authentication.authenticatedAt
                ).toBe(
                    authenticatedAt
                );

            }
        );


        it(
            "does not authenticate when authentication fails",
            () => {

                const context =
                    createSecurityContext();


                const result =
                    authenticationSecurityContextBridge.apply(
                        context,
                        {

                            authenticated:
                                false,

                            provider:
                                "ZALO",

                            identityId:
                                null,

                            reason:
                                "Authentication failed",

                            authenticatedAt:
                                null,

                        }
                    );


                expect(
                    result.authentication.status
                ).toBe(
                    "UNAUTHENTICATED"
                );

            }
        );


        it(
            "rejects authentication for a different identity",
            () => {

                const identity = {

                    id:
                        "FOUNDER-001",

                    type:
                        "FOUNDER" as const,

                    name:
                        "Founder",

                    source:
                        "system-founder-bootstrap",

                    verified:
                        true,

                    createdAt:
                        Date.now(),

                };


                const context =
                    createSecurityContext(
                        identity
                    );


                const result =
                    authenticationSecurityContextBridge.apply(
                        context,
                        {

                            authenticated:
                                true,

                            provider:
                                "ZALO",

                            identityId:
                                "OTHER-001",

                            reason:
                                "Authentication successful",

                            authenticatedAt:
                                Date.now(),

                        }
                    );


                expect(
                    result.authentication.status
                ).toBe(
                    "UNAUTHENTICATED"
                );

            }
        );


    }
);
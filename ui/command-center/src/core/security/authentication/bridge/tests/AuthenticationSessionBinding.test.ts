import {
    describe,
    expect,
    it
} from "vitest";


import {
    createSecurityContext
} from "../../../context/SecurityContext";

import {
    authenticationSessionBinding
} from "../AuthenticationSessionBinding";


describe(
    "MCK-SECURITY-FOUNDATION-001.5 Session Binding",
    () => {


        it(
            "binds an authenticated Founder identity to an active session",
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
                    authenticationSessionBinding.bind(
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
                    result.session.status
                ).toBe(
                    "ACTIVE"
                );


                expect(
                    result.session.sessionId
                ).toBeTruthy();


                expect(
                    result.session.createdAt
                ).toBeTruthy();


                expect(
                    result.session.lastActiveAt
                ).toBeTruthy();

            }
        );


        it(
            "does not create a session for failed authentication",
            () => {

                const context =
                    createSecurityContext();


                const result =
                    authenticationSessionBinding.bind(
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
                    result.session.sessionId
                ).toBeNull();


                expect(
                    result.session.status
                ).toBe(
                    "INACTIVE"
                );

            }
        );


        it(
            "does not bind a session to a different identity",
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
                    authenticationSessionBinding.bind(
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
                    result.session.sessionId
                ).toBeNull();


                expect(
                    result.session.status
                ).toBe(
                    "INACTIVE"
                );

            }
        );


    }
);
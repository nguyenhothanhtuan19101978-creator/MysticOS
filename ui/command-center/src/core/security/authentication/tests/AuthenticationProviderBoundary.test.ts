import {
    describe,
    expect,
    it
} from "vitest";


import {
    AuthenticationService
} from "../AuthenticationService";


import type {
    AuthenticationProvider
} from "../AuthenticationProvider";


describe(
    "MCK-SECURITY-FOUNDATION-001.3 Authentication Provider Boundary",
    () => {


        it(
            "routes authentication through the provider boundary",
            () => {


                const provider:
                    AuthenticationProvider = {

                    id:
                        "ZALO",

                    authenticate(
                        request
                    ){

                        expect(
                            request.credential
                        ).toBe(
                            "test-credential"
                        );


                        return {

                            authenticated:
                                true,

                            provider:
                                "ZALO",

                            identityId:
                                "FOUNDER-001",

                            reason:
                                "Test authentication passed",

                            authenticatedAt:
                                Date.now(),

                        };

                    }

                };


                const service =
                    new AuthenticationService();


                service.register(
                    provider
                );


                const result =
                    service.authenticate(
                        "ZALO",
                        {
                            credential:
                                "test-credential"
                        }
                    );


                expect(
                    result.authenticated
                ).toBe(true);


                expect(
                    result.identityId
                ).toBe(
                    "FOUNDER-001"
                );


                expect(
                    result.provider
                ).toBe(
                    "ZALO"
                );

            }
        );


        it(
            "rejects authentication when provider is not registered",
            () => {


                const service =
                    new AuthenticationService();


                const result =
                    service.authenticate(
                        "ZALO",
                        {
                            credential:
                                "test-credential"
                        }
                    );


                expect(
                    result.authenticated
                ).toBe(false);


                expect(
                    result.identityId
                ).toBe(null);


                expect(
                    result.reason
                ).toBe(
                    "Authentication provider not registered"
                );

            }
        );


        it(
            "does not fake successful Zalo authentication",
            async () => {


                const {
                    zaloAuthenticationProvider
                } =
                    await import(
                        "../ZaloAuthenticationProvider"
                    );


                const result =
                    zaloAuthenticationProvider.authenticate(
                        {
                            credential:
                                "placeholder"
                        }
                    );


                expect(
                    result.authenticated
                ).toBe(false);


                expect(
                    result.provider
                ).toBe(
                    "ZALO"
                );


                expect(
                    result.identityId
                ).toBe(null);

            }
        );

    }
);

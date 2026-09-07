import {
    describe,
    expect,
    it,
} from "vitest";

import {
    FounderAuthenticationRuntime,
} from "./FounderAuthenticationRuntime";

import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

import {
    securityContextManager,
} from "../context/SecurityContextManager";


describe(
    "FounderAuthenticationRuntime",
    () => {

        const founderId = "FOUNDER-001";

        it(
            "fails closed with the default authentication source",
            async () => {


                const runtime =
                    new FounderAuthenticationRuntime();

                const result =
                    await runtime.activate();

                expect(result.success).toBe(false);

                const context =
                    securityContextManager.getContext();

                expect(context).not.toBeNull();

                expect(
                    context?.status,
                ).not.toBe("VALID");

                expect(
                    context?.authentication.status,
                ).toBe("UNAUTHENTICATED");

                expect(
                    context?.session.status,
                ).toBe("INACTIVE");
            },
        );


        it(
            "accepts a trusted assertion through the injected source",
            async () => {


                const source:
                    FounderAuthenticationSource = {

                    async authenticate():
                        Promise<FounderAuthenticationAssertion> {

                        return {
                            authenticated: true,
                            provider: "SECONDARY",
                            identityId: founderId,
                            reason:
                                "Trusted test authentication",
                            authenticatedAt: Date.now(),
                        };

                    },
                };


                const runtime =
                    new FounderAuthenticationRuntime(
                        source,
                    );


                const result =
                    await runtime.activate();


                expect(result.success).toBe(true);


                const context =
                    securityContextManager.getContext();


                expect(context).not.toBeNull();

                expect(
                    context?.status,
                ).toBe("VALID");

                expect(
                    context?.authentication.status,
                ).toBe("AUTHENTICATED");

                expect(
                    context?.session.status,
                ).toBe("ACTIVE");

                expect(
                    context?.authorization.capabilities,
                ).toEqual(["EVIDENCE_READ"]);
            },
        );

    },
);

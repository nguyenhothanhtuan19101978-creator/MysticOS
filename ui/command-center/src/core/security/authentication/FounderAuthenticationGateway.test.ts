import {
    describe,
    expect,
    it,
} from "vitest";

import {
    createSecurityContext,
} from "../context/SecurityContext";

import {
    FounderAuthenticationGateway,
} from "./FounderAuthenticationGateway";

import {
    DefaultDenyFounderAuthenticationSource,
} from "./DefaultDenyFounderAuthenticationSource";

import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

describe(
    "FounderAuthenticationGateway",
    () => {

        const founderId = "FOUNDER-001";

        function createContext() {
            return createSecurityContext({
                id: founderId,
                type: "FOUNDER",
                name: "Founder",
                source: "test",
                verified: true,
                createdAt: Date.now(),
            });
        }

        it(
            "denies when no trusted authentication assertion exists",
            async () => {

                const gateway =
                    new FounderAuthenticationGateway(
                        new DefaultDenyFounderAuthenticationSource(),
                    );

                const context =
                    createContext();

                const result =
                    await gateway.authenticate(context);

                expect(result.success).toBe(false);
                expect(result.context.status).not.toBe("VALID");
                expect(
                    result.context.authentication.status,
                ).toBe("UNAUTHENTICATED");
                expect(
                    result.context.session.status,
                ).toBe("INACTIVE");
            },
        );

        it(
            "activates a trusted Founder authentication assertion",
            async () => {

                const source: FounderAuthenticationSource = {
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

                const gateway =
                    new FounderAuthenticationGateway(
                        source,
                    );

                const result =
                    await gateway.authenticate(
                        createContext(),
                    );

                expect(result.success).toBe(true);

                expect(
                    result.context.authentication.status,
                ).toBe("AUTHENTICATED");

                expect(
                    result.context.session.status,
                ).toBe("ACTIVE");

                expect(
                    result.context.status,
                ).toBe("VALID");

                expect(
                    result.context.authorization.capabilities,
                ).toEqual(["EVIDENCE_READ"]);
            },
        );

        it(
            "denies a trusted assertion for another identity",
            async () => {

                const source: FounderAuthenticationSource = {
                    async authenticate():
                        Promise<FounderAuthenticationAssertion> {
                        return {
                            authenticated: true,
                            provider: "ZALO",
                            identityId: "FOUNDER-999",
                            reason:
                                "Server-validated linked Zalo Founder session",
                            authenticatedAt: Date.now(),
                        };
                    },
                };

                const gateway =
                    new FounderAuthenticationGateway(
                        source,
                    );

                const context =
                    createContext();

                const result =
                    await gateway.authenticate(
                        context,
                    );

                expect(result.success).toBe(false);
                expect(
                    result.context.status,
                ).not.toBe("VALID");
                expect(
                    result.context.session.status,
                ).toBe("INACTIVE");
            },
        );

        it(
            "denies an assertion without authentication timestamp",
            async () => {

                const source: FounderAuthenticationSource = {
                    async authenticate() {
                        return {
                            authenticated: true,
                            provider: "SECONDARY",
                            identityId: founderId,
                            reason:
                                "Invalid trusted assertion",
                            authenticatedAt: 0,
                        } as FounderAuthenticationAssertion;
                    },
                };

                const gateway =
                    new FounderAuthenticationGateway(
                        source,
                    );

                const result =
                    await gateway.authenticate(
                        createContext(),
                    );

                expect(result.success).toBe(false);
                expect(
                    result.context.status,
                ).not.toBe("VALID");
            },
        );

    },
);

import {
    afterEach,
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
import { sessionManager } from "../SessionManager";


describe(
    "FounderAuthenticationRuntime",
    () => {

        const founderId = "FOUNDER-001";

        afterEach(() => {
            new FounderAuthenticationRuntime().deactivate();
        });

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
            "revokes local Founder access when the server session can no longer be resolved",
            async () => {
                let calls = 0;
                const authenticatedAt = Date.now();
                const source: FounderAuthenticationSource = {
                    async authenticate(): Promise<FounderAuthenticationAssertion | null> {
                        calls += 1;
                        if (calls > 1) return null;
                        return {
                            authenticated: true,
                            provider: "ZALO",
                            identityId: founderId,
                            reason: "Server-validated linked Zalo Founder session",
                            authenticatedAt,
                        };
                    },
                };
                const runtime = new FounderAuthenticationRuntime(source);
                expect((await runtime.activate()).success).toBe(true);
                const sessionId = securityContextManager.getContext()?.session.sessionId;
                expect(sessionId).toBeTruthy();

                await expect(runtime.revalidate()).resolves.toBe(false);
                expect(securityContextManager.getContext()).toBeNull();
                expect(sessionManager.getSession(sessionId!)?.status).toBe("revoked");
            },
        );

        it(
            "keeps the active context only when the same server session is revalidated",
            async () => {
                const authenticatedAt = Date.now();
                const source: FounderAuthenticationSource = {
                    async authenticate(): Promise<FounderAuthenticationAssertion> {
                        return {
                            authenticated: true,
                            provider: "ZALO",
                            identityId: founderId,
                            reason: "Server-validated linked Zalo Founder session",
                            authenticatedAt,
                        };
                    },
                };
                const runtime = new FounderAuthenticationRuntime(source);
                expect((await runtime.activate()).success).toBe(true);

                await expect(runtime.revalidate()).resolves.toBe(true);
                expect(securityContextManager.getContext()?.status).toBe("VALID");
                runtime.deactivate();
            },
        );

        it(
            "does not treat an older revalidation as proof for a newer context",
            async () => {
                let resolveRevalidation!: (value: FounderAuthenticationAssertion | null) => void;
                let calls = 0;
                const authenticatedAt = Date.now();
                const source: FounderAuthenticationSource = {
                    authenticate: () => {
                        calls += 1;
                        if (calls === 1) {
                            return Promise.resolve({
                                authenticated: true,
                                provider: "ZALO",
                                identityId: founderId,
                                reason: "Initial server-validated session",
                                authenticatedAt,
                            });
                        }
                        return new Promise(resolve => {
                            resolveRevalidation = resolve;
                        });
                    },
                };
                const runtime = new FounderAuthenticationRuntime(source);
                expect((await runtime.activate()).success).toBe(true);
                const pendingRevalidation = runtime.revalidate();

                const replacementRuntime = new FounderAuthenticationRuntime({
                    async authenticate(): Promise<FounderAuthenticationAssertion> {
                        return {
                            authenticated: true,
                            provider: "ZALO",
                            identityId: founderId,
                            reason: "Newer server-validated session",
                            authenticatedAt: authenticatedAt + 1,
                        };
                    },
                });
                expect((await replacementRuntime.activate()).success).toBe(true);
                const replacementContext = securityContextManager.getContext();

                resolveRevalidation({
                    authenticated: true,
                    provider: "ZALO",
                    identityId: founderId,
                    reason: "Stale server-validated session",
                    authenticatedAt,
                });

                await expect(pendingRevalidation).resolves.toBe(false);
                expect(securityContextManager.getContext()).toBe(replacementContext);
                expect(replacementContext?.status).toBe("VALID");
                expect(replacementContext?.session.status).toBe("ACTIVE");
            },
        );

        it(
            "revokes the local session and clears SecurityContext on deactivation",
            async () => {
                const source: FounderAuthenticationSource = {
                    async authenticate(): Promise<FounderAuthenticationAssertion> {
                        return {
                            authenticated: true,
                            provider: "ZALO",
                            identityId: founderId,
                            reason: "Server-validated linked Zalo Founder session",
                            authenticatedAt: Date.now(),
                        };
                    },
                };
                const runtime = new FounderAuthenticationRuntime(source);
                const activated = await runtime.activate();
                expect(activated.success).toBe(true);

                const sessionId = securityContextManager.getContext()?.session.sessionId;
                expect(sessionId).toBeTruthy();
                expect(sessionManager.getSession(sessionId!)?.status).toBe("active");

                runtime.deactivate();

                expect(securityContextManager.getContext()).toBeNull();
                expect(sessionManager.getSession(sessionId!)?.status).toBe("revoked");
            },
        );

        it(
            "does not restore SecurityContext when deactivation wins an in-flight login",
            async () => {
                let resolveAuthentication!: (value: FounderAuthenticationAssertion | null) => void;
                const source: FounderAuthenticationSource = {
                    authenticate: () => new Promise(resolve => {
                        resolveAuthentication = resolve;
                    }),
                };
                const runtime = new FounderAuthenticationRuntime(source);
                const pendingActivation = runtime.activate();

                runtime.deactivate();
                resolveAuthentication({
                    authenticated: true,
                    provider: "ZALO",
                    identityId: founderId,
                    reason: "Server-validated linked Zalo Founder session",
                    authenticatedAt: Date.now(),
                });

                await expect(pendingActivation).resolves.toEqual({
                    success: false,
                    reason: "Founder authentication attempt superseded",
                });
                expect(securityContextManager.getContext()).toBeNull();
            },
        );

        it(
            "lets a separate runtime instance invalidate an older pending login",
            async () => {
                let resolveAuthentication!: (value: FounderAuthenticationAssertion | null) => void;
                const source: FounderAuthenticationSource = {
                    authenticate: () => new Promise(resolve => {
                        resolveAuthentication = resolve;
                    }),
                };
                const loginRuntime = new FounderAuthenticationRuntime(source);
                const pendingActivation = loginRuntime.activate();

                // The UI creates a fresh runtime instance for sign-out.
                new FounderAuthenticationRuntime().deactivate();
                resolveAuthentication({
                    authenticated: true,
                    provider: "ZALO",
                    identityId: founderId,
                    reason: "Server-validated linked Zalo Founder session",
                    authenticatedAt: Date.now(),
                });

                await expect(pendingActivation).resolves.toEqual({
                    success: false,
                    reason: "Founder authentication attempt superseded",
                });
                expect(securityContextManager.getContext()).toBeNull();
            },
        );

        it(
            "does not let an older concurrent login overwrite the newer login",
            async () => {
                const resolvers: Array<(value: FounderAuthenticationAssertion | null) => void> = [];
                const source: FounderAuthenticationSource = {
                    authenticate: () => new Promise(resolve => {
                        resolvers.push(resolve);
                    }),
                };
                const runtime = new FounderAuthenticationRuntime(source);
                const olderActivation = runtime.activate();
                const newerActivation = runtime.activate();

                const newerAuthenticatedAt = Date.now();
                resolvers[1]({
                    authenticated: true,
                    provider: "ZALO",
                    identityId: founderId,
                    reason: "Newer server-validated session",
                    authenticatedAt: newerAuthenticatedAt,
                });
                await expect(newerActivation).resolves.toMatchObject({ success: true });
                const newerContext = securityContextManager.getContext();
                expect(newerContext?.authentication.authenticatedAt).toBe(newerAuthenticatedAt);

                resolvers[0]({
                    authenticated: true,
                    provider: "ZALO",
                    identityId: founderId,
                    reason: "Older server-validated session",
                    authenticatedAt: newerAuthenticatedAt - 1,
                });
                await expect(olderActivation).resolves.toEqual({
                    success: false,
                    reason: "Founder authentication attempt superseded",
                });
                expect(securityContextManager.getContext()).toBe(newerContext);
                expect(securityContextManager.getContext()?.authentication.authenticatedAt)
                    .toBe(newerAuthenticatedAt);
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

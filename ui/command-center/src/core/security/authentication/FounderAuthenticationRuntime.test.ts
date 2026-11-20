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

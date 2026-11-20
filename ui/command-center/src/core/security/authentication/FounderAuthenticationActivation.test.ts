import { describe, expect, it } from "vitest";

import {
    FounderMFA,
} from "../../governance/auth/FounderMFA";

import {
    createSecurityContext,
} from "../context/SecurityContext";

import {
    founderAuthenticationActivation,
} from "./FounderAuthenticationActivation";

describe(
    "FounderAuthenticationActivation",
    () => {

        const founderId = "FOUNDER-001";
        const secret = "founder-secret";
        const deviceFingerprint = "device-001";

        /*
         * FounderMFA currently uses its internal toy hash.
         * This value is the deterministic hash produced by
         * FounderMFA.hash("founder-secret").
         */
        const secretHash = "739064462";

        function createMFA(): FounderMFA {
            return new FounderMFA({
                founderId,
                secretHash,
                deviceFingerprint,
                createdAt: Date.now(),
            });
        }

        it(
            "activates authenticated Founder into a valid evidence context",
            () => {
                const context =
                    createSecurityContext({
                        id: founderId,
                        type: "FOUNDER",
                        name: "Nguyễn Hồ Thanh Tuấn",
                        source: "test",
                        verified: true,
                        createdAt: Date.now(),
                    });

                const result =
                    founderAuthenticationActivation.activate(
                        context,
                        createMFA(),
                        founderId,
                        secret,
                        deviceFingerprint,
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
            "rejects a matching identity that is not marked as a verified Founder",
            () => {
                const context = createSecurityContext({
                    id: founderId,
                    type: "FOUNDER",
                    name: "Founder",
                    source: "unverified-test",
                    verified: false,
                    createdAt: Date.now(),
                });

                const result = founderAuthenticationActivation.activateFromAuthentication(
                    context,
                    {
                        authenticated: true,
                        provider: "ZALO",
                        identityId: founderId,
                        reason: "Server-validated Zalo Founder session",
                        authenticatedAt: Date.now(),
                    },
                );

                expect(result.success).toBe(false);
                expect(result.reason).toContain("verified Founder");
                expect(result.context.status).not.toBe("VALID");
            },
        );

        it(
            "rejects an unknown Founder identity",
            () => {
                const context =
                    createSecurityContext({
                        id: founderId,
                        type: "FOUNDER",
                        name: "Nguyễn Hồ Thanh Tuấn",
                        source: "test",
                        verified: true,
                        createdAt: Date.now(),
                    });

                const result =
                    founderAuthenticationActivation.activate(
                        context,
                        createMFA(),
                        "WRONG-FOUNDER",
                        secret,
                        deviceFingerprint,
                    );

                expect(result.success).toBe(false);
                expect(
                    result.context.status,
                ).not.toBe("VALID");
            },
        );

        it(
            "rejects an invalid secret",
            () => {
                const context =
                    createSecurityContext({
                        id: founderId,
                        type: "FOUNDER",
                        name: "Nguyễn Hồ Thanh Tuấn",
                        source: "test",
                        verified: true,
                        createdAt: Date.now(),
                    });

                const result =
                    founderAuthenticationActivation.activate(
                        context,
                        createMFA(),
                        founderId,
                        "wrong-secret",
                        deviceFingerprint,
                    );

                expect(result.success).toBe(false);
                expect(
                    result.context.authentication.status,
                ).toBe("UNAUTHENTICATED");
            },
        );

        it(
            "rejects an invalid device fingerprint",
            () => {
                const context =
                    createSecurityContext({
                        id: founderId,
                        type: "FOUNDER",
                        name: "Nguyễn Hồ Thanh Tuấn",
                        source: "test",
                        verified: true,
                        createdAt: Date.now(),
                    });

                const result =
                    founderAuthenticationActivation.activate(
                        context,
                        createMFA(),
                        founderId,
                        secret,
                        "wrong-device",
                    );

                expect(result.success).toBe(false);
                expect(
                    result.context.status,
                ).not.toBe("VALID");
            },
        );
    },
);
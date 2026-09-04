import { describe, expect, it } from "vitest";

import {
    createSecurityContext,
} from "../security/context/SecurityContext";

import {
    securityGuard,
} from "./SecurityGuard";


describe(
    "SecurityGuard",
    () => {

        it(
            "denies when no security context exists",
            () => {

                expect(
                    securityGuard.authenticate(null),
                ).toBe(false);

            },
        );

        it(
            "denies an un-authenticated context",
            () => {

                const context =
                    createSecurityContext({
                        id: "FOUNDER-001",
                        type: "FOUNDER",
                        name: "Founder",
                        source: "test",
                        verified: true,
                        createdAt: Date.now(),
                    });

                expect(
                    securityGuard.authenticate(context),
                ).toBe(false);

            },
        );

        it(
            "allows a valid authenticated active session",
            () => {

                const context =
                    createSecurityContext({
                        id: "FOUNDER-001",
                        type: "FOUNDER",
                        name: "Founder",
                        source: "test",
                        verified: true,
                        createdAt: Date.now(),
                    });

                context.authentication = {
                    status: "AUTHENTICATED",
                    provider: "SECONDARY",
                    authenticatedAt: Date.now(),
                };

                context.session = {
                    sessionId: "session-001",
                    status: "ACTIVE",
                    createdAt: Date.now(),
                    lastActiveAt: Date.now(),
                };

                context.status = "VALID";

                expect(
                    securityGuard.authenticate(context),
                ).toBe(true);

            },
        );

    },
);

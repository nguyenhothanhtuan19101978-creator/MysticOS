import {
    describe,
    expect,
    it
} from "vitest";

import { createSecurityContext } from "../../SecurityContext";
import { SecurityContextIntegrityGate } from "../SecurityContextIntegrityGate";

describe(
    "MCK-SECURITY-FOUNDATION-001.12 Security Context Integrity Gate",
    () => {

        it(
            "denies missing context",
            () => {

                const gate =
                    new SecurityContextIntegrityGate();

                const result =
                    gate.check(null);

                expect(
                    result.allowed
                ).toBe(false);

            }
        );


        it(
            "denies unauthenticated context",
            () => {

                const context =
                    createSecurityContext({
                        id: "founder",
                        type: "FOUNDER",
                        name: "Founder",
                        source: "test",
                        verified: true,
                        createdAt: Date.now()
                    });

                const gate =
                    new SecurityContextIntegrityGate();

                const result =
                    gate.check(context);

                expect(
                    result.allowed
                ).toBe(false);

            }
        );


        it(
            "denies inactive session",
            () => {

                const context =
                    createSecurityContext({
                        id: "founder",
                        type: "FOUNDER",
                        name: "Founder",
                        source: "test",
                        verified: true,
                        createdAt: Date.now()
                    });

                context.authentication.status =
                    "AUTHENTICATED";

                context.session.status =
                    "INACTIVE";

                context.status =
                    "VALID";

                const gate =
                    new SecurityContextIntegrityGate();

                const result =
                    gate.check(context);

                expect(
                    result.allowed
                ).toBe(false);

            }
        );


        it(
            "allows a structurally valid active security context",
            () => {

                const context =
                    createSecurityContext({
                        id: "founder",
                        type: "FOUNDER",
                        name: "Founder",
                        source: "test",
                        verified: true,
                        createdAt: Date.now()
                    });

                context.authentication.status =
                    "AUTHENTICATED";

                context.authentication.provider =
                    "ZALO";

                context.authentication.authenticatedAt =
                    Date.now();

                context.session.status =
                    "ACTIVE";

                context.session.sessionId =
                    "session-test";

                context.session.createdAt =
                    Date.now();

                context.session.lastActiveAt =
                    Date.now();

                context.status =
                    "VALID";

                const gate =
                    new SecurityContextIntegrityGate();

                const result =
                    gate.check(context);

                expect(
                    result.allowed
                ).toBe(true);

            }
        );


        it(
            "denies revoked context",
            () => {

                const context =
                    createSecurityContext({
                        id: "founder",
                        type: "FOUNDER",
                        name: "Founder",
                        source: "test",
                        verified: true,
                        createdAt: Date.now()
                    });

                context.authentication.status =
                    "AUTHENTICATED";

                context.session.status =
                    "ACTIVE";

                context.session.sessionId =
                    "session-test";

                context.status =
                    "REVOKED";

                const gate =
                    new SecurityContextIntegrityGate();

                const result =
                    gate.check(context);

                expect(
                    result.allowed
                ).toBe(false);

            }
        );

    }
);

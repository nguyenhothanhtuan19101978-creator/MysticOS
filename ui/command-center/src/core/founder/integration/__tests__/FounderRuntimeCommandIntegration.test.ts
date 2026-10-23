import { describe, expect, it } from "vitest";

import {
    FounderRuntimeCommandIntegration,
} from "../FounderRuntimeCommandIntegration";

describe(
    "FounderRuntimeCommandIntegration",
    () => {
        it(
            "translates an accepted Founder decision into a runtime command packet",
            () => {
                const integration =
                    new FounderRuntimeCommandIntegration();

                const packet =
                    integration.process({
                        accepted: true,
                        command: "REFRESH_RUNTIME",
                        domain: "RUNTIME",
                        reason: "Founder command accepted",
                        authority: "FOUNDER",
                        timestamp: Date.now(),
                    });

                expect(packet.source).toBe("FOUNDER");
                expect(packet.command).toBe("REFRESH_RUNTIME");
                expect(packet.domain).toBe("RUNTIME");
                expect(packet.authority).toBe("FOUNDER");
            },
        );

        it(
            "rejects a Founder decision that was not accepted",
            () => {
                const integration =
                    new FounderRuntimeCommandIntegration();

                expect(() =>
                    integration.process({
                        accepted: false,
                        command: "REFRESH_RUNTIME",
                        domain: "RUNTIME",
                        reason: "Founder authorization required",
                        authority: "FOUNDER",
                        timestamp: Date.now(),
                    }),
                ).toThrow("Founder command rejected");
            },
        );
    },
);

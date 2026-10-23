
import { describe, expect, it } from "vitest";
import { FounderAuthenticationRuntime } from "./FounderAuthenticationRuntime";
import {
    ProductionFounderAuthenticationSource,
    type FounderAuthenticationAuthority,
} from "./ProductionFounderAuthenticationSource";

describe("Founder authentication production integration", () => {
    it("fails closed when production authority is unavailable", async () => {
        const source = new ProductionFounderAuthenticationSource(null);
        const runtime = new FounderAuthenticationRuntime(source);

        const result = await runtime.activate();

        expect(result.success).toBe(false);
    });

    it("passes credential material to the trusted authority and activates SecurityContext", async () => {
        const authority: FounderAuthenticationAuthority = {
            async authenticate(secret, deviceFingerprint) {
                expect(secret).toBe("founder-secret");
                expect(deviceFingerprint).toBe("DEVICE-001");

                return {
                    authenticated: true,
                    provider: "SECONDARY",
                    identityId: "FOUNDER-001",
                    reason: "Trusted production authentication authority",
                    authenticatedAt: Date.now(),
                };
            },
        };

        const source = new ProductionFounderAuthenticationSource(authority);
        const runtime = new FounderAuthenticationRuntime(source);

        const result = await runtime.activate(
            "founder-secret",
            "DEVICE-001",
        );

        expect(result.success).toBe(true);
        expect(result.reason).toBe("Founder authentication activated");
    });
});
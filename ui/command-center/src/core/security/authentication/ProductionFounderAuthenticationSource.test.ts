import { describe, expect, it } from "vitest";
import {
    ProductionFounderAuthenticationSource,
    type FounderAuthenticationAuthority,
} from "./ProductionFounderAuthenticationSource";
import type { FounderAuthenticationAssertion } from "./FounderAuthenticationSource";

const trustedAssertion: FounderAuthenticationAssertion = {
    authenticated: true,
    provider: "SECONDARY",
    identityId: "FOUNDER-001",
    reason: "Trusted production authentication authority",
    authenticatedAt: Date.now(),
};

describe("ProductionFounderAuthenticationSource", () => {
    it("fails closed when no authentication authority is configured", async () => {
        const source = new ProductionFounderAuthenticationSource();

        const result = await source.authenticate();

        expect(result).toBeNull();
    });

    it("accepts a trusted authenticated assertion", async () => {
        const authority: FounderAuthenticationAuthority = {
            async authenticate() {
                return trustedAssertion;
            },
        };

        const source = new ProductionFounderAuthenticationSource(authority);

        const result = await source.authenticate(
    "founder-secret",
    "DEVICE-001",
);

        expect(result).toEqual(trustedAssertion);
    });

    
    it("rejects an assertion without founder identity", async () => {
        const authority: FounderAuthenticationAuthority = {
            async authenticate() {
                return {
                    ...trustedAssertion,
                    identityId: "",
                };
            },
        };

        const source = new ProductionFounderAuthenticationSource(authority);

        const result = await source.authenticate();

        expect(result).toBeNull();
    });

    it("rejects an assertion without authentication timestamp", async () => {
        const authority: FounderAuthenticationAuthority = {
            async authenticate() {
                return {
                    ...trustedAssertion,
                    authenticatedAt: 0,
                };
            },
        };

        const source = new ProductionFounderAuthenticationSource(authority);

        const result = await source.authenticate();

        expect(result).toBeNull();
    });
});

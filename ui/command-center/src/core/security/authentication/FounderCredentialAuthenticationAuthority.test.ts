import { describe, expect, it } from "vitest";
import {
    FounderCredentialAuthenticationAuthority,
} from "./FounderCredentialAuthenticationAuthority";
import type { FounderCredential } from "../../governance/auth/FounderCredential";
import type { FounderCredentialSource } from "./FounderCredentialSource";

describe("FounderCredentialAuthenticationAuthority", () => {
    const credential: FounderCredential = {
        founderId: "FOUNDER-001",
        secretHash: "739064462",
        deviceFingerprint: "DEVICE-001",
        createdAt: 1700000000000,
    };

    const source: FounderCredentialSource = {
        async load() {
            return credential;
        },
    };

    it("authenticates a valid Founder credential", async () => {
        const authority =
            new FounderCredentialAuthenticationAuthority(source);

        const result = await authority.authenticate(
            "founder-secret",
            "DEVICE-001",
        );

        expect(result).not.toBeNull();
        expect(result?.authenticated).toBe(true);
        expect(result?.identityId).toBe("FOUNDER-001");
        expect(result?.provider).toBe("SECONDARY");
        expect(result?.authenticatedAt).toEqual(expect.any(Number));
    });

    it("rejects an incorrect secret", async () => {
        const authority =
            new FounderCredentialAuthenticationAuthority(source);

        const result = await authority.authenticate(
            "wrong-secret",
            "DEVICE-001",
        );

        expect(result).toBeNull();
    });

    it("rejects a mismatched device fingerprint", async () => {
        const authority =
            new FounderCredentialAuthenticationAuthority(source);

        const result = await authority.authenticate(
            "founder-secret",
            "OTHER-DEVICE",
        );

        expect(result).toBeNull();
    });

    it("fails closed when no credential is provisioned", async () => {
        const emptySource: FounderCredentialSource = {
            async load() {
                return null;
            },
        };

        const authority =
            new FounderCredentialAuthenticationAuthority(emptySource);

        const result = await authority.authenticate(
            "founder-secret",
            "DEVICE-001",
        );

        expect(result).toBeNull();
    });
    it("does not expose the plaintext secret in the authentication assertion", async () => {
        const authority =
            new FounderCredentialAuthenticationAuthority(source);

        const result = await authority.authenticate(
            "founder-secret",
            "DEVICE-001",
        );

        expect(result).not.toBeNull();
        expect(result).not.toHaveProperty("secret");
        expect(result).not.toHaveProperty("secretHash");
        expect(JSON.stringify(result)).not.toContain("founder-secret");
        expect(JSON.stringify(result)).not.toContain("739064462");
    });
});


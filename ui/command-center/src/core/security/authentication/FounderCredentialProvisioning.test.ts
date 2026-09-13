import { describe, expect, it } from "vitest";
import {
    FounderCredentialProvisioning,
} from "./FounderCredentialProvisioning";
import type { FounderCredential } from "../../governance/auth/FounderCredential";

describe("FounderCredentialProvisioning", () => {
    it("provisions a founder credential that can be loaded", async () => {
        const credential: FounderCredential = {
            founderId: "FOUNDER-001",
            secretHash: "PROVISIONED-HASH",
            deviceFingerprint: "DEVICE-001",
            createdAt: Date.now(),
        };

        const provisioning = new FounderCredentialProvisioning();

        await provisioning.provision(credential);

        await expect(provisioning.load()).resolves.toEqual(credential);
    });

    it("rejects an incomplete founder credential", async () => {
        const provisioning = new FounderCredentialProvisioning();

        await expect(
            provisioning.provision({
                founderId: "",
                secretHash: "PROVISIONED-HASH",
                deviceFingerprint: "DEVICE-001",
                createdAt: Date.now(),
            }),
        ).rejects.toThrow("Invalid founder credential");
    });

    it("fails closed before any credential is provisioned", async () => {
        const provisioning = new FounderCredentialProvisioning();

        await expect(provisioning.load()).resolves.toBeNull();
    });
});
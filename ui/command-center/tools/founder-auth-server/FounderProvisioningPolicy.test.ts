import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  resolveFounderCredentialFilePath,
  validateFounderProvisioningMetadata,
} from "./FounderProvisioningPolicy.js";

describe("Founder provisioning policy", () => {
  it("accepts bounded Founder ID and device fingerprint", () => {
    expect(
      validateFounderProvisioningMetadata({
        founderId: "FOUNDER-001",
        deviceFingerprint: "DEVICE-001",
      }),
    ).toEqual({
      founderId: "FOUNDER-001",
      deviceFingerprint: "DEVICE-001",
    });
  });

  it.each(["", " FOUNDER-001", "FOUNDER-001 ", "bad\nvalue"])(
    "rejects invalid Founder ID %j",
    (founderId) => {
      expect(() =>
        validateFounderProvisioningMetadata({
          founderId,
          deviceFingerprint: "DEVICE-001",
        }),
      ).toThrow();
    },
  );

  it("rejects an empty, padded, or oversized device fingerprint", () => {
    for (const deviceFingerprint of [
      "",
      " DEVICE",
      "DEVICE ",
      "x".repeat(257),
    ]) {
      expect(() =>
        validateFounderProvisioningMetadata({
          founderId: "FOUNDER-001",
          deviceFingerprint,
        }),
      ).toThrow();
    }
  });

  it("requires an absolute operator-configured credential path", () => {
    expect(() => resolveFounderCredentialFilePath(undefined)).toThrow(
      "MYSTICOS_FOUNDER_CREDENTIAL_FILE",
    );
    expect(() => resolveFounderCredentialFilePath("credentials.json")).toThrow(
      "absolute",
    );
    const absolutePath = join(tmpdir(), "founder.json");
    expect(resolveFounderCredentialFilePath(absolutePath)).toBe(absolutePath);
  });
});

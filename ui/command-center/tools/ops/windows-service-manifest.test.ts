import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { validateServiceManifest } from "../../scripts/validate-windows-service-manifest.mjs";

const root = resolve(import.meta.dirname, "../..");
const manifest = JSON.parse(readFileSync(resolve(root, "config/windows-services.manifest.json"), "utf8"));

describe("Windows service staging manifest", () => {
  it("validates all seven reserved services without starting or contacting them", () => {
    const result = validateServiceManifest(manifest, root);
    expect(result.errors).toEqual([]);
    expect(result.warnings.length).toBeGreaterThan(0);
  });

  it("rejects a non-loopback listener", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-FounderAuth").listener.bindHost = "0.0.0.0";
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("bindHost"))).toBe(true);
  });

  it("rejects a manifest that claims production installation authority", () => {
    const altered = structuredClone(manifest);
    altered.policy.installAuthorized = true;
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("non-authorized staging posture"))).toBe(true);
  });

  it("rejects environment-variable values instead of names", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-ZaloAuth").environmentVariableNames.push("synthetic-secret-value");
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("environmentVariableNames"))).toBe(true);
  });
});

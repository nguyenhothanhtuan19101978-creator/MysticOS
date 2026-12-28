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

  it("pins the one-shot manifest health timeout while leaving supervisor policy unset", () => {
    for (const service of manifest.services) {
      if (service.healthProbe.status === "unsupported") {
        expect(service.healthProbe.timeoutMs).toBeNull();
        continue;
      }
      expect(service.healthProbe.timeoutMs).toBe(2000);
      expect(service.healthProbe.startupGraceMs).toBeNull();
      expect(service.healthProbe.failureThreshold).toBeNull();
    }
  });

  it("defines a bounded continuous health-monitor interval", () => {
    expect(manifest.policy.healthMonitorIntervalSeconds).toBe(30);
    const altered = structuredClone(manifest);
    altered.policy.healthMonitorIntervalSeconds = 1;
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("healthMonitorIntervalSeconds"))).toBe(true);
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

  it("rejects source environment variables missing from the manifest", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-FounderAuth")
      .environmentVariableNames = altered.services.find(service => service.id === "MysticOS-FounderAuth")
      .environmentVariableNames.filter(name => name !== "MYSTICOS_FOUNDER_AUTH_PORT");
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("source references undeclared environment variable MYSTICOS_FOUNDER_AUTH_PORT"))).toBe(true);
  });

  it("rejects a default listener port that differs from source", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-ZaloAuth").listener.port = 5180;
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("default port does not match"))).toBe(true);
  });

  it("rejects source files that omit the declared executable entry point", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-ExcelCsdl").sourceFiles = [];
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("sourceFiles must include the executable entryPoint"))).toBe(true);
  });

  it("reports malformed source-file and data-root metadata without throwing", () => {
    const altered = structuredClone(manifest);
    const service = altered.services.find(service => service.id === "MysticOS-FounderAuth");
    service.sourceFiles = {};
    service.dataRoots = {};
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("sourceFiles must contain safe repository-relative paths"))).toBe(true);
    expect(result.errors.some(message => message.includes("dataRoots must be an array"))).toBe(true);
  });


  it("pins WinSW 2.15.0 to the x64 .NET Framework executable for the auth services", () => {
    expect(manifest.serviceAdapter.scope).toEqual([
      "MysticOS-FounderAuth",
      "MysticOS-ZaloAuth",
    ]);
    expect(manifest.serviceAdapter.package).toMatchObject({
      format: "nupkg",
      targetFramework: "net462",
      minimumWindowsFramework: "4.6.2",
      architecture: "x64",
      executablePath: "lib/net462-full/WinSW.NET462.exe",
      sha256: "98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e",
    });
    expect(manifest.serviceAdapter.installAuthorized).toBe(false);
  });

  it("rejects the unsupported .NET 8 self-contained wrapper target", () => {
    const altered = structuredClone(manifest);
    altered.serviceAdapter.package.targetFramework = "net8.0-windows";
    altered.serviceAdapter.package.executablePath = "tools/WinSW-x64.exe";
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("verified x64 WinSW .NET Framework executable"))).toBe(true);
  });

  it("keeps service-account credentials out of WinSW XML and requires an interactive prompt", () => {
    const altered = structuredClone(manifest);
    altered.serviceAdapter.credentialsEmbeddedInXml = true;
    altered.serviceAdapter.accountProvisioning = "xml";
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("interactive account prompting"))).toBe(true);
  });

  it("rejects an invalid health-probe status type", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-Caddy").healthProbe.status = null;
    const result = validateServiceManifest(altered, root);
    expect(result.errors.some(message => message.includes("health probe status must be a string"))).toBe(true);
  });
});

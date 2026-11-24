import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  healthHandlerSources,
  routeMethodEvidence,
  validateProductionApiMethodContract
} from "../../scripts/validate-production-api-method-contract.mjs";

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(testDirectory, "../..");
const inventory = readFileSync(resolve(repoRoot, "docs/PRODUCTION_API_ROUTE_INVENTORY.md"), "utf8");
const manifest = JSON.parse(readFileSync(resolve(repoRoot, "config/windows-services.manifest.json"), "utf8"));
const sourcePaths = [...new Set([...routeMethodEvidence.flatMap(item => [item.source, item.methodSource].filter(Boolean)), ...healthHandlerSources])];
const sourceFiles = Object.fromEntries(sourcePaths.map(path => [
  path,
  readFileSync(resolve(repoRoot, path), "utf8")
]));
const healthSource = readFileSync(resolve(repoRoot, "tools/service-health/LocalServiceHealth.ts"), "utf8");
const input = { inventory, sourceFiles, manifest, healthSource };

describe("production API method and local health contract", () => {
  it("matches all documented methods to mapped handler evidence and loopback health", () => {
    const report = validateProductionApiMethodContract(input);
    expect(report.status).toBe("PASS");
    expect(report.checkedRoutes).toBe(20);
    expect(report.checkedHealthHandlers).toBe(6);
    expect(report.checkedNodeServices).toBe(6);
    expect(report.issues).toEqual([]);
  });

  it("blocks an inventory method drift", () => {
    const route = "/__mysticos/founder-auth/login";
    const changed = inventory.split(/\r?\n/).map(line => line.includes(route) && line.includes("| POST |")\n      ? line.replace("| POST |", "| GET |")\n      : line).join("\n");\n    expect(changed).not.toBe(inventory);
    const report = validateProductionApiMethodContract({ ...input, inventory: changed });
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes("inventory method mismatch") && issue.includes(route))).toBe(true);
  });

  it("blocks missing handler method evidence", () => {
    const item = routeMethodEvidence.find(entry => entry.route === "/__mysticos/zalo/login");
    const changed = { ...sourceFiles, [item.source]: sourceFiles[item.source].replaceAll(item.evidence, "") };\n    expect(changed[item.source]).not.toBe(sourceFiles[item.source]);
    const report = validateProductionApiMethodContract({ ...input, sourceFiles: changed });
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes(item.route))).toBe(true);
  });

  it("blocks a Node service manifest that is not loopback-bound", () => {
    const changedManifest = {
      ...manifest,
      services: manifest.services.map(service => service.id === "MysticOS-ExcelCsdl"
        ? { ...service, listener: { ...service.listener, bindHost: "0.0.0.0" } }
        : service)
    };
    const report = validateProductionApiMethodContract({ ...input, manifest: changedManifest });
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes("MysticOS-ExcelCsdl"))).toBe(true);
  });

  it("blocks health handlers without GET-only loopback enforcement", () => {
    const changed = healthSource.replace('if (req.method !== "GET")', 'if (req.method !== "POST")');
    const report = validateProductionApiMethodContract({ ...input, healthSource: changed });
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes("fixed GET paths and loopback peers"))).toBe(true);
  });
});

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { routeSourceEvidence, validateProductionApiRouteSourceMap } from "../../scripts/validate-production-api-route-source-map.mjs";

const testDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(testDirectory, "../..");
const inventoryDocument = readFileSync(resolve(repoRoot, "docs/PRODUCTION_API_ROUTE_INVENTORY.md"), "utf8");\nconst sourceFiles = Object.fromEntries(
  [...new Set(routeSourceEvidence.map(item => item.source))].map(path => [
    path,
    readFileSync(resolve(repoRoot, path), "utf8")
  ])
);

describe("production API route source map validator", () => {
  it("confirms every documented route has its mapped source declaration", () => {
    const report = validateProductionApiRouteSourceMap(sourceFiles, inventoryDocument);
    expect(report.status).toBe("PASS");
    expect(report.checkedRoutes).toBe(20);
    expect(report.issues).toEqual([]);
  });

  it("blocks a missing source declaration", () => {
    const first = routeSourceEvidence[0];
    const changed = {
      ...sourceFiles,
      [first.source]: sourceFiles[first.source].replace(first.evidence, "")
    };
    const report = validateProductionApiRouteSourceMap(changed, inventoryDocument);
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes(first.route))).toBe(true);
  });

  it("blocks an unavailable mapped source file", () => {
    const first = routeSourceEvidence[0];
    const changed = { ...sourceFiles, [first.source]: undefined };
    const report = validateProductionApiRouteSourceMap(changed);
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes("source file unavailable"))).toBe(true);
  });
  it("blocks a mapped route missing from the Markdown inventory", () => {
    const first = routeSourceEvidence[0];
    const changed = inventoryDocument.replace(first.route, "/__mysticos/removed-route");
    const report = validateProductionApiRouteSourceMap(sourceFiles, changed);
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes(first.route))).toBe(true);
  });

});

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { validateProductionApiRouteInventory } from "../../scripts/validate-production-api-route-inventory.mjs";

const testDirectory = dirname(fileURLToPath(import.meta.url));
const inventory = readFileSync(resolve(testDirectory, "../../docs/PRODUCTION_API_ROUTE_INVENTORY.md"), "utf8");
const tick = String.fromCharCode(96);

describe("production API route inventory validator", () => {
  it("accepts the current source-mapped inventory while preserving deny-by-default", () => {
    const report = validateProductionApiRouteInventory(inventory);
    expect(report.status).toBe("PASS");
    expect(report.routeCount).toBeGreaterThanOrEqual(20);
    expect(report.issues).toEqual([]);
  });

  it("blocks an inventory that claims a route is approved", () => {
    const changed = inventory.replace("DENY until Founder provisioning", "APPROVED for public ingress");
    const report = validateProductionApiRouteInventory(changed);
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.some(issue => issue.includes("not explicitly denied"))).toBe(true);
  });

  it("blocks removal of a route section or required disposition column", () => {
    const start = inventory.indexOf("## 3. Internal service-to-service routes");
    const end = inventory.indexOf("\n## ", start + 1);
    const withoutInternal = inventory.slice(0, start) + inventory.slice(end);
    expect(validateProductionApiRouteInventory(withoutInternal).status).toBe("BLOCKED");
    const withoutColumn = inventory.replace("| Route | Method | Owner | Authentication / controls | Edge disposition |", "| Route | Method | Owner | Authentication / controls |");
    expect(validateProductionApiRouteInventory(withoutColumn).status).toBe("BLOCKED");
  });

  it("blocks missing deny-by-default and loopback health policies", () => {
    const changed = inventory
      .replace("Deny unknown paths, methods, encoded aliases, and catch-all proxying.", "Unknown routes are handled.")
      .replace("deny them at browser ingress", "allow them at browser ingress");
    const report = validateProductionApiRouteInventory(changed);
    expect(report.status).toBe("BLOCKED");
    expect(report.issues.length).toBeGreaterThanOrEqual(2);
  });

  it("blocks duplicate route/method declarations", () => {
    const loginRow = inventory.split("\n").find(line => line.includes("/founder-auth/login"));
    const sessionRow = inventory.split("\n").find(line => line.includes("/founder-auth/session"));
    const duplicateSessionRow = loginRow.replace("/founder-auth/login", "/founder-auth/session");
    const changed = inventory.replace(sessionRow, duplicateSessionRow + "\n" + sessionRow);
    expect(validateProductionApiRouteInventory(changed).status).toBe("BLOCKED");
  });
});

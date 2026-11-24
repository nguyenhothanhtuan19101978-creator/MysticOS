import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateProductionApiRouteInventory } from "../../scripts/validate-production-api-route-inventory.mjs";

const inventory = readFileSync(new URL("../../docs/PRODUCTION_API_ROUTE_INVENTORY.md", import.meta.url), "utf8");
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
    const withoutColumn = inventory.replace("| Route | Method | Owner | Edge disposition |", "| Route | Method | Owner |");
    expect(validateProductionApiRouteInventory(withoutColumn).status).toBe("BLOCKED");
  });

  it("blocks missing deny-by-default and loopback health policies", () => {
    const changed = inventory
      .replace("Deny unknown paths, methods, encoded aliases, and catch-all proxying.", "Unknown routes are handled.")
      .replace("The six Node services with health integration expose fixed", "Some services expose");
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

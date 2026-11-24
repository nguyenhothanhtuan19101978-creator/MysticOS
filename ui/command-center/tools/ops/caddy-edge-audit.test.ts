import { describe, expect, it } from "vitest";
import { assessCaddyEdge } from "../../scripts/audit-windows-caddy-edge.mjs";

const manifest = {
  status: "staging-inventory-not-installable",
  services: [{
    id: "MysticOS-Caddy",
    executable: { runtime: null, entryPoint: null, packageScript: null,
      artifact: "Caddy Windows binary; version and checksum not established" },
    healthProbe: { status: "unsupported" }
  }]
};
const localSetupScript = `
if ($env:NODE_ENV -eq 'production' -or $env:MYSTICOS_ENVIRONMENT -eq 'production') { throw 'refuse production' }
https://localhost:5173 {
    bind 127.0.0.1
    reverse_proxy 127.0.0.1:5174
}
`;
const designDocument = `
### Canonical hostname
Choose one real hostname; do not use the placeholder.
1. Direct edge
2. Managed tunnel / protected edge
A production route inventory must list every frontend API path.
`;
const packageJson = { scripts: { "mysticos:https:setup": "powershell ./scripts/mysticos-https-local.ps1" } };
const routeInventoryDocument = `# MysticOS Production API Route Inventory

Status: inventory-only; no production routes approved

| Route | Methods | Owner |
|---|---|---|
| /example | GET | example |

Deny every API route at the production edge until an individual route receives a separate review and approval. This includes all /__mysticos/* paths.
Deny all \`/_ops/*\` health and readiness paths from browser/public ingress.
Deny unknown paths, methods, encoded aliases, and catch-all proxying. Do not create a broad \`/__mysticos/*\` reverse proxy.
Never expose Node listener ports.
`;

describe("Caddy production edge audit", () => {
  it("keeps production blocked while artifact, hostname, ingress and health remain unresolved", () => {
    const report = assessCaddyEdge({
      manifest, localSetupScript, designDocument, packageJson, routeInventoryDocument
    });
    expect(report.overallStatus).toBe("BLOCKED");
    expect(report.localDevelopmentProfile).toBe("ISOLATED");
    expect(report.gates.filter(gate => gate.status === "PASS").map(gate => gate.name))
      .toEqual([
        "localProfileProductionGuard", "localProfileLoopbackIsolation",
        "productionPackageLifecycle", "productionRouteInventoryEvidence"
      ]);
  });

  it("does not mistake a development Caddyfile for a production edge", () => {
    const report = assessCaddyEdge({ manifest, localSetupScript, designDocument, packageJson, routeInventoryDocument });
    expect(report.gates.find(gate => gate.name === "productionArtifactPin").status).toBe("BLOCKED");
    expect(report.gates.find(gate => gate.name === "productionHealthContract").status).toBe("BLOCKED");
    expect(report.overallStatus).toBe("BLOCKED");
  });

  it("blocks when local setup loses its production refusal guard", () => {
    const report = assessCaddyEdge({
      manifest, localSetupScript: "https://localhost:5173 { bind 127.0.0.1 reverse_proxy 127.0.0.1:5174 }",
      designDocument, packageJson, routeInventoryDocument
    });
    expect(report.gates.find(gate => gate.name === "localProfileProductionGuard").status).toBe("BLOCKED");
  });

  it("blocks a prose-only or incomplete route inventory", () => {
    const proseOnly = assessCaddyEdge({
      manifest, localSetupScript, designDocument, packageJson,
      routeInventoryDocument: "Production route inventory mentioned in prose."
    });
    expect(proseOnly.gates.find(gate => gate.name === "productionRouteInventoryEvidence").status).toBe("BLOCKED");

    const normalizedPolicies = [
      "Deny every API route at the production edge until an individual route receives a separate review and approval.",
      "Deny all /_ops/* health and readiness paths from browser/public ingress.",
      "Deny unknown paths, methods, encoded aliases, and catch-all proxying.",
      "Do not create a broad /__mysticos/* reverse proxy.",
      "Never expose Node listener ports."
    ];
    const normalizedInventory = routeInventoryDocument.replace(/`/g, "");
    for (const missingPolicy of normalizedPolicies) {
      const incomplete = assessCaddyEdge({
        manifest, localSetupScript, designDocument, packageJson,
        routeInventoryDocument: normalizedInventory.replace(missingPolicy, "")
      });
      expect(incomplete.gates.find(gate => gate.name === "productionRouteInventoryEvidence").status)
        .toBe("BLOCKED");
    }
  });

  it("recognizes explicit deny-by-default controls without treating them as production approval", () => {
    const report = assessCaddyEdge({
      manifest, localSetupScript, designDocument, packageJson, routeInventoryDocument
    });
    expect(report.gates.find(gate => gate.name === "productionRouteInventoryEvidence").status).toBe("PASS");
    expect(report.overallStatus).toBe("BLOCKED");
  });
});

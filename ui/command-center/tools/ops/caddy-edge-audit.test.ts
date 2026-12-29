import { describe, expect, it } from "vitest";
import { assessCaddyEdge } from "../../scripts/audit-windows-caddy-edge.mjs";

const manifest = {
  status: "staging-inventory-not-installable",
  services: [
    {
      id: "MysticOS-Caddy",
      executable: {
        runtime: null,
        entryPoint: null,
        packageScript: null,
        artifact: "Caddy Windows binary; version and checksum not established",
      },
      healthProbe: { status: "unsupported" },
    },
  ],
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
const packageJson = {
  scripts: {
    "mysticos:https:setup": "powershell ./scripts/mysticos-https-local.ps1",
  },
};
const routeInventoryDocument = `# MysticOS Production API Route Inventory

Status: inventory-only; no production routes approved

| Route | Methods | Owner |
|---|---|---|
| /__mysticos/example | GET | example | source controls | No body | no-store | DENY pending separate review |

Deny every API route at the production edge until an individual route receives a separate review and approval. This includes all /__mysticos/* paths.
Deny all \`/_ops/*\` health and readiness paths from browser/public ingress.
Deny unknown paths, methods, encoded aliases, and catch-all proxying. Do not create a broad \`/__mysticos/*\` reverse proxy.
Never expose Node listener ports.
Serve only the reviewed static production SPA artifact after its release path, integrity, and read-only ACL are established. Complete the exact static-only route policy.
`;

describe("Caddy production edge audit", () => {
  it("keeps production blocked while artifact, hostname, ingress and health remain unresolved", () => {
    const report = assessCaddyEdge({
      manifest,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument,
    });
    expect(report.overallStatus).toBe("BLOCKED");
    expect(report.localDevelopmentProfile).toBe("ISOLATED");
    expect(
      report.gates
        .filter((gate) => gate.status === "PASS")
        .map((gate) => gate.name),
    ).toEqual([
      "localProfileProductionGuard",
      "localProfileLoopbackIsolation",
      "productionPackageLifecycle",
      "productionRouteInventoryEvidence",
      "staticSpaOnlyPolicy",
      "allMappedRoutesDenied",
    ]);
  });

  it("does not mistake a development Caddyfile for a production edge", () => {
    const report = assessCaddyEdge({
      manifest,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument,
    });
    expect(
      report.gates.find((gate) => gate.name === "productionArtifactPin").status,
    ).toBe("BLOCKED");
    expect(
      report.gates.find((gate) => gate.name === "productionHealthContract")
        .status,
    ).toBe("BLOCKED");
    expect(report.overallStatus).toBe("BLOCKED");
  });

  it("blocks when local setup loses its production refusal guard", () => {
    const report = assessCaddyEdge({
      manifest,
      localSetupScript:
        "https://localhost:5173 { bind 127.0.0.1 reverse_proxy 127.0.0.1:5174 }",
      designDocument,
      packageJson,
      routeInventoryDocument,
    });
    expect(
      report.gates.find((gate) => gate.name === "localProfileProductionGuard")
        .status,
    ).toBe("BLOCKED");
  });

  it("blocks a prose-only or incomplete route inventory", () => {
    const proseOnly = assessCaddyEdge({
      manifest,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument: "Production route inventory mentioned in prose.",
    });
    expect(
      proseOnly.gates.find(
        (gate) => gate.name === "productionRouteInventoryEvidence",
      ).status,
    ).toBe("BLOCKED");

    const normalizedPolicies = [
      "Deny every API route at the production edge until an individual route receives a separate review and approval.",
      "Deny all /_ops/* health and readiness paths from browser/public ingress.",
      "Deny unknown paths, methods, encoded aliases, and catch-all proxying.",
      "Do not create a broad /__mysticos/* reverse proxy.",
      "Never expose Node listener ports.",
    ];
    const normalizedInventory = routeInventoryDocument.replace(/`/g, "");
    for (const missingPolicy of normalizedPolicies) {
      const incomplete = assessCaddyEdge({
        manifest,
        localSetupScript,
        designDocument,
        packageJson,
        routeInventoryDocument: normalizedInventory.replace(missingPolicy, ""),
      });
      expect(
        incomplete.gates.find(
          (gate) => gate.name === "productionRouteInventoryEvidence",
        ).status,
      ).toBe("BLOCKED");
    }
  });

  it("blocks a mapped API route without an explicit deny disposition", () => {
    const changed = routeInventoryDocument.replace(
      "DENY pending separate review",
      "ALLOW",
    );
    const report = assessCaddyEdge({
      manifest,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument: changed,
    });
    expect(
      report.gates.find((gate) => gate.name === "allMappedRoutesDenied").status,
    ).toBe("BLOCKED");
  });

  it("blocks an inventory that does not restrict Caddy to the reviewed static SPA", () => {
    const changed = routeInventoryDocument.replace(
      "Serve only the reviewed static production SPA artifact",
      "Serve the production application",
    );
    const report = assessCaddyEdge({
      manifest,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument: changed,
    });
    expect(
      report.gates.find((gate) => gate.name === "staticSpaOnlyPolicy").status,
    ).toBe("BLOCKED");
  });

  it("recognizes explicit deny-by-default controls without treating them as production approval", () => {
    const report = assessCaddyEdge({
      manifest,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument,
    });
    expect(
      report.gates.find(
        (gate) => gate.name === "productionRouteInventoryEvidence",
      ).status,
    ).toBe("PASS");
    expect(report.overallStatus).toBe("BLOCKED");
  });

  it("pins verified Caddy artifact independently from executable deployment identity", () => {
    const pinned = structuredClone(manifest);
    pinned.services[0].executable.artifact = {
      name: "Caddy",
      version: "2.11.9",
      platform: "windows-amd64",
      archive: {
        fileName: "caddy_2.11.9_windows_amd64.zip",
        sha256:
          "ad93112d335ee687100c4c9f11bced16ca590377976b7fe7883882b9e797e472",
        sha512:
          "98753d5d42650383d00619ac70917a217141f9e92314185bf6c1b8b439cfcfdf8393da0ebb4675c8cb3b23d29a19aabe99dc5aca64fa1bfc3a1ba22509b06871",
      },
      binary: {
        fileName: "caddy.exe",
        sha256:
          "2622e239c79df700b0eb92cbd950d1edee365e155a7859f358f0e55f002df591",
      },
      signedManifest: {
        fileName: "caddy_2.11.9_checksums.txt",
        archiveSha512:
          "98753d5d42650383d00619ac70917a217141f9e92314185bf6c1b8b439cfcfdf8393da0ebb4675c8cb3b23d29a19aabe99dc5aca64fa1bfc3a1ba22509b06871",
        signatureStatus: "verified",
      },
      signature: {
        method: "Sigstore cosign verify-blob",
        status: "verified",
        cosignVersion: "3.1.7",
        certificateIdentity:
          "https://github.com/caddyserver/caddy/.github/workflows/release.yml@refs/tags/v2.11.9",
        oidcIssuer: "https://token.actions.githubusercontent.com",
      },
    };
    const report = assessCaddyEdge({
      manifest: pinned,
      localSetupScript,
      designDocument,
      packageJson,
      routeInventoryDocument,
    });
    expect(
      report.gates.find((gate) => gate.name === "productionArtifactPin").status,
    ).toBe("PASS");
    expect(
      report.gates.find((gate) => gate.name === "productionExecutableIdentity")
        .status,
    ).toBe("BLOCKED");
    expect(
      report.gates.find((gate) => gate.name === "productionHealthContract")
        .status,
    ).toBe("BLOCKED");
    expect(report.overallStatus).toBe("BLOCKED");
  });
});

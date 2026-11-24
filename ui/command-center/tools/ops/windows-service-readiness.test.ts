import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { assessActivationReadiness } from "../../scripts/report-windows-service-readiness.mjs";

const root = resolve(import.meta.dirname, "../..");
const manifest = JSON.parse(readFileSync(resolve(root, "config/windows-services.manifest.json"), "utf8"));

describe("Windows service activation readiness report", () => {
  it("keeps all seven services blocked while staging authorization is false", () => {
    const report = assessActivationReadiness(manifest, root);
    expect(report.manifestValid).toBe(true);
    expect(report.overallStatus).toBe("BLOCKED");
    expect(report.services).toHaveLength(7);
    expect(report.services.every(service => service.status === "BLOCKED")).toBe(true);
    expect(report.stagingPolicySafe).toBe(true);
  });

  it("identifies Caddy's unresolved source identity and endpoint", () => {
    const caddy = assessActivationReadiness(manifest, root).services
      .find(service => service.id === "MysticOS-Caddy");
    expect(caddy.gates.find(gate => gate.name === "sourceIdentity").status).toBe("BLOCKED");
    expect(caddy.gates.find(gate => gate.name === "loopbackEndpoint").status).toBe("BLOCKED");
    expect(caddy.gates.find(gate => gate.name === "healthContract").status).toBe("BLOCKED");
  });

  it("recognizes source-level gates without claiming runtime provisioning", () => {
    const report = assessActivationReadiness(manifest, root);
    const founder = report.services.find(service => service.id === "MysticOS-FounderAuth");
    expect(founder.gates.find(gate => gate.name === "sourceIdentity").status).toBe("PASS");
    expect(founder.gates.find(gate => gate.name === "loopbackEndpoint").status).toBe("PASS");
    expect(founder.gates.find(gate => gate.name === "healthContract").status).toBe("PASS");
    expect(founder.gates.find(gate => gate.name === "secureRuntimeProvisioning").status).toBe("BLOCKED");
  });

  it("never treats a modified authorization policy as permission to activate", () => {
    const altered = structuredClone(manifest);
    altered.policy.installAuthorized = true;
    const report = assessActivationReadiness(altered, root);
    expect(report.manifestValid).toBe(false);
    expect(report.overallStatus).toBe("BLOCKED");
    expect(report.stagingPolicySafe).toBe(false);
  });

  it("blocks an unverified health contract", () => {
    const altered = structuredClone(manifest);
    altered.services.find(service => service.id === "MysticOS-ZaloAuth").healthProbe.status = "implemented";
    const report = assessActivationReadiness(altered, root);
    const zalo = report.services.find(service => service.id === "MysticOS-ZaloAuth");
    expect(zalo.gates.find(gate => gate.name === "healthContract").status).toBe("BLOCKED");
  });
});

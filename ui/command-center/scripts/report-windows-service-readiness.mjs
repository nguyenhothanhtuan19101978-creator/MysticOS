import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validateServiceManifest } from "./validate-windows-service-manifest.mjs";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");
const manifestPath = resolve(repoRoot, "config", "windows-services.manifest.json");

const PASS = "PASS";
const BLOCKED = "BLOCKED";

export function assessActivationReadiness(manifest, root = repoRoot) {
  const validation = validateServiceManifest(manifest, root);
  const stagingPolicySafe = manifest?.status === "staging-inventory-not-installable" &&
    manifest?.policy?.installAuthorized === false &&
    manifest?.policy?.productionActivationAuthorized === false;
  const services = Array.isArray(manifest?.services) ? manifest.services.map(service => {
    const executable = service?.executable ?? {};
    const listener = service?.listener ?? {};
    const probe = service?.healthProbe ?? {};
    const dependencies = service?.dependencies ?? {};
    const sourceIdentity = typeof executable.entryPoint === "string" &&
      typeof executable.packageScript === "string";
    const loopbackEndpoint = listener.bindHost === "127.0.0.1" &&
      Number.isInteger(listener.port) && listener.port >= 1 && listener.port <= 65535;
    const healthContract = typeof probe.status === "string" &&
      probe.status.includes("verified") &&
      probe.livePath === "/_ops/live" && probe.readyPath === "/_ops/ready";
    const dependencyDeclaration = dependencies.status !== "not-established" &&
      Array.isArray(dependencies.required) && Array.isArray(dependencies.conditional);
    const gates = [
      { name: "sourceIdentity", status: sourceIdentity ? PASS : BLOCKED,
        detail: sourceIdentity ? "Entry point and package script are declared." : "Executable entry point or package script is unresolved." },
      { name: "loopbackEndpoint", status: loopbackEndpoint ? PASS : BLOCKED,
        detail: loopbackEndpoint ? "Source-default endpoint is explicitly loopback." : "Loopback bind host or source-default port is unresolved." },
      { name: "healthContract", status: healthContract ? PASS : BLOCKED,
        detail: healthContract ? "A verified fixed-path health contract is declared." : "A verified health contract is unavailable." },
      { name: "dependencyDeclaration", status: dependencyDeclaration ? PASS : BLOCKED,
        detail: dependencyDeclaration ? "Required and conditional dependency metadata is declared." : "Dependency state is not established." },
      { name: "activationAuthorization", status: BLOCKED,
        detail: stagingPolicySafe ? "Installation and production activation are explicitly unauthorized." : "Manifest is not in the required non-authorized staging posture; stop for policy review." },
      { name: "secureRuntimeProvisioning", status: BLOCKED,
        detail: "Runtime values, secret files, data contents, and ACLs are intentionally not inspected; separate secure provisioning review is required." }
    ];
    return {
      id: service?.id ?? "(unknown service)",
      classification: service?.classification ?? "unclassified",
      activation: service?.activation ?? "activation gate not declared",
      status: gates.every(gate => gate.status === PASS) ? PASS : BLOCKED,
      gates
    };
  }) : [];

  return {
    manifestValid: validation.errors.length === 0,
    errors: validation.errors,
    warnings: validation.warnings,
    stagingPolicySafe,
    overallStatus: validation.errors.length === 0 && stagingPolicySafe &&
      services.every(service => service.status === PASS) ? PASS : BLOCKED,
    services
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    console.error("[BLOCKED] Windows service manifest is missing or invalid JSON.");
    process.exit(2);
  }

  const report = assessActivationReadiness(manifest);
  for (const message of report.errors) console.error("[MANIFEST_FAIL] " + message);
  for (const message of report.warnings) console.log("[MANIFEST_WARN] " + message);
  console.log("MysticOS Windows Operations Manager — ACTIVATION READINESS (READ ONLY)");
  console.log("[INFO] Source and manifest metadata only; no runtime values, credentials, databases, processes, or listeners are inspected.");
  console.log("[INFO] No service is installed, started, stopped, signaled, contacted, or reconfigured.");
  for (const service of report.services) {
    console.log(`[${service.status}] ${service.id} — ${service.classification}`);
    for (const gate of service.gates) console.log(`  [${gate.status}] ${gate.name}: ${gate.detail}`);
    console.log("  [INFO] Declared activation gate: " + service.activation);
  }
  if (!report.manifestValid) {
    console.error(`[BLOCKED] Manifest validation found ${report.errors.length} issue(s); readiness report is not trustworthy.`);
    process.exit(2);
  }
  console.log(`[BLOCKED] Overall activation readiness: ${report.overallStatus}. SCM installation and production activation remain unauthorized.`);
  process.exit(2);
}

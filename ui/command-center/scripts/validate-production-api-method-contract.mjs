import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");

function includesSourceEvidence(source, evidence) {
  const normalizedSource = source.replace(/\s+/g, " ");
  const normalizedEvidence = evidence.replace(/\s+/g, " ").trim();
  return normalizedSource.includes(normalizedEvidence);
}

export const routeMethodEvidence = [
  { route: "/__mysticos/founder-auth/login", methods: "POST", source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts", evidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/founder-auth/session", methods: "POST", source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts", evidence: 'if (path === FOUNDER_AUTH_SESSION_PATH)', methodEvidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/founder-auth/logout", methods: "POST", source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts", evidence: 'FOUNDER_AUTH_LOGOUT_PATH, ].includes(target)', methodEvidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/zalo/login", methods: "GET", source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts", evidence: 'url.pathname === ZALO_AUTH_LOGIN_PATH && req.method === "GET"' },
  { route: "/__mysticos/zalo/callback", methods: "GET", source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts", evidence: 'url.pathname === ZALO_AUTH_CALLBACK_PATH && req.method === "GET"' },
  { route: "/__mysticos/zalo/session", methods: "GET", source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts", evidence: 'url.pathname === ZALO_AUTH_SESSION_PATH && req.method === "GET"' },
  { route: "/__mysticos/zalo/logout", methods: "POST", source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts", evidence: 'url.pathname === ZALO_AUTH_LOGOUT_PATH && req.method === "POST"' },
  { route: "/__mysticos/zalo/founder-step-up", methods: "POST", source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts", evidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/zalo/founder-login", methods: "POST", source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts", evidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/council/reality-proof-verification", methods: "POST", source: "tools/reality-proof-council-bridge/handler.ts", evidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/excel-encryption/inspect", methods: "POST", source: "tools/excel-encryption-server/start.mjs", evidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/excel-encryption/encrypt", methods: "POST", source: "tools/excel-encryption-server/start.mjs", evidence: 'operation === BASE_PATH + "/encrypt"' },
  { route: "/__mysticos/excel-encryption/decrypt", methods: "POST", source: "tools/excel-encryption-server/start.mjs", evidence: 'operation === BASE_PATH + "/decrypt"' },
  { route: "/__mysticos/excel-csdl/lookup", methods: "POST", source: "tools/excel-csdl-server/CsdlHttpServer.ts", evidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/founder-auth/zalo-step-up", methods: "POST", source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts", evidence: 'if (isStepUpServiceRoute)' },
  { route: "/__mysticos/founder-auth/zalo-login", methods: "POST", source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts", evidence: 'if (isZaloLoginServiceRoute)' },
  { route: "/__mysticos/reality-proof/challenge", methods: "POST", source: "src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.ts", evidence: 'if (req.url === "/challenge")', methodEvidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/reality-proof/attest", methods: "POST", source: "src/core/bicanh/evidence/verification/RealityProofAttestationNodeHandler.ts", evidence: 'if (req.url === "/attest")', methodEvidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/council/code-evidence", methods: "POST", source: "vite.config.ts", evidence: '"/__mysticos/council/code-evidence"', methodEvidence: 'if (req.method !== "POST")' },
  { route: "/__mysticos/council/reality-inspection", methods: "POST", source: "vite.config.ts", evidence: '"/__mysticos/council/reality-inspection"', methodSource: "src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.ts", methodEvidence: 'if (req.method !== "POST")' }
];

export const healthHandlerSources = [
  "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts",
  "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts",
  "tools/reality-proof-council-bridge/handler.ts",
  "tools/reality-proof-verifier/start.ts",
  "tools/excel-encryption-server/start.mjs",
  "tools/excel-csdl-server/CsdlHttpServer.ts"
];

function parseInventoryMethods(markdown) {
  const methods = new Map();
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.trimStart().startsWith("|")) continue;
    const cells = line.split("|").map(cell => cell.trim());
    const route = cells[1]?.replaceAll("`", "");
    const declared = cells[2];
    if (typeof route === "string" && route.startsWith("/__mysticos/") &&
        typeof declared === "string" && /^[A-Z]+(?:,\s*[A-Z]+)*$/.test(declared)) {
      methods.set(route, declared.split(",").map(value => value.trim()).sort().join(","));
    }
  }
  return methods;
}

export function validateProductionApiMethodContract({ inventory, sourceFiles, manifest, healthSource }) {
  const issues = [];
  const inventoryMethods = parseInventoryMethods(inventory);
  for (const item of routeMethodEvidence) {
    const declared = inventoryMethods.get(item.route);
    const expected = item.methods.split(",").sort().join(",");
    if (!declared) issues.push("route or method declaration missing from inventory: " + item.route);
    else if (declared !== expected) issues.push("inventory method mismatch for " + item.route + ": expected " + expected + ", found " + declared);

    const source = sourceFiles[item.source];
    if (typeof source !== "string") issues.push("method source unavailable for " + item.route + ": " + item.source);
    else if (!includesSourceEvidence(source, item.evidence)) issues.push("route/source evidence missing for " + item.route + " in " + item.source);
    const methodSourcePath = item.methodSource ?? item.source;
    const methodSource = sourceFiles[methodSourcePath];
    if (item.methodEvidence && (typeof methodSource !== "string" || !methodSource.includes(item.methodEvidence))) {
      issues.push("HTTP method guard missing for " + item.route + " in " + methodSourcePath);
    }
  }

  for (const sourcePath of healthHandlerSources) {
    const source = sourceFiles[sourcePath];
    if (typeof source !== "string" || !source.includes("handleLocalServiceHealth(req, res")) {
      issues.push("local health handler integration missing: " + sourcePath);
    }
  }

  if (typeof healthSource !== "string" ||
      !healthSource.includes('export const LOCAL_SERVICE_LIVE_PATH = "/_ops/live"') ||
      !healthSource.includes('export const LOCAL_SERVICE_READY_PATH = "/_ops/ready"') ||
      !healthSource.includes('if (req.method !== "GET")') ||
      !healthSource.includes("isLoopbackPeer(req.socket.remoteAddress)")) {
    issues.push("local health source must enforce fixed GET paths and loopback peers");
  }

  const services = Array.isArray(manifest?.services) ? manifest.services : [];
  const nodeServices = services.filter(service => service.id !== "MysticOS-Caddy");
  if (nodeServices.length !== 6) {
    issues.push("expected exactly six Node service entries in the staging manifest");
  }
  for (const service of nodeServices) {
    if (service.listener?.bindHost !== "127.0.0.1") {
      issues.push("service listener is not explicitly loopback-bound: " + String(service.id));
    }
    if (service.healthProbe?.livePath !== "/_ops/live" ||
        service.healthProbe?.readyPath !== "/_ops/ready") {
      issues.push("service health paths do not match the fixed local contract: " + String(service.id));
    }
  }

  return {
    status: issues.length === 0 ? "PASS" : "BLOCKED",
    checkedRoutes: routeMethodEvidence.length,
    checkedHealthHandlers: healthHandlerSources.length,
    checkedNodeServices: nodeServices.length,
    issues
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const inventory = readFileSync(resolve(repoRoot, "docs/PRODUCTION_API_ROUTE_INVENTORY.md"), "utf8");
  const manifest = JSON.parse(readFileSync(resolve(repoRoot, "config/windows-services.manifest.json"), "utf8"));
  const sourcePaths = [...new Set([...routeMethodEvidence.flatMap(item => [item.source, item.methodSource].filter(Boolean)), ...healthHandlerSources])];
  const sourceFiles = Object.fromEntries(sourcePaths.map(path => {
    try { return [path, readFileSync(resolve(repoRoot, path), "utf8")]; }
    catch { return [path, null]; }
  }));
  const healthSource = readFileSync(resolve(repoRoot, "tools/service-health/LocalServiceHealth.ts"), "utf8");
  const report = validateProductionApiMethodContract({ inventory, sourceFiles, manifest, healthSource });
  console.log("MysticOS Production API Method and Local Health Contract - VALIDATION (READ ONLY)");
  console.log("[INFO] Reads only the route inventory, explicit handler sources, service manifest and local health contract; no network, process, secret, service or machine operations.");
  for (const issue of report.issues) console.log("[BLOCKED] " + issue);
  console.log("[" + report.status + "] " + report.checkedRoutes + " route methods, " + report.checkedHealthHandlers + " health handlers and " + report.checkedNodeServices + " Node service manifest entries checked.");
  process.exit(report.status === "PASS" ? 0 : 2);
}

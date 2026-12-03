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

export const routeSourceEvidence = [
  {
    route: "/__mysticos/founder-auth/login",
    source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts",
    evidence: 'FOUNDER_AUTH_LOGIN_PATH = "/__mysticos/founder-auth/login"',
  },
  {
    route: "/__mysticos/founder-auth/session",
    source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts",
    evidence: 'FOUNDER_AUTH_SESSION_PATH = "/__mysticos/founder-auth/session"',
  },
  {
    route: "/__mysticos/founder-auth/logout",
    source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts",
    evidence: 'FOUNDER_AUTH_LOGOUT_PATH = "/__mysticos/founder-auth/logout"',
  },
  {
    route: "/__mysticos/zalo/login",
    source: "tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts",
    evidence: 'ZALO_AUTH_LOGIN_PATH = "/__mysticos/zalo/login"',
  },
  {
    route: "/__mysticos/zalo/callback",
    source: "tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts",
    evidence: 'ZALO_AUTH_CALLBACK_PATH = "/__mysticos/zalo/callback"',
  },
  {
    route: "/__mysticos/zalo/session",
    source: "tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts",
    evidence: 'ZALO_AUTH_SESSION_PATH = "/__mysticos/zalo/session"',
  },
  {
    route: "/__mysticos/zalo/logout",
    source: "tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts",
    evidence: 'ZALO_AUTH_LOGOUT_PATH = "/__mysticos/zalo/logout"',
  },
  {
    route: "/__mysticos/zalo/founder-step-up",
    source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts",
    evidence: 'ZALO_AUTH_FOUNDER_STEP_UP_PATH = "/__mysticos/zalo/founder-step-up"',
  },
  {
    route: "/__mysticos/zalo/founder-login",
    source: "tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts",
    evidence: 'ZALO_AUTH_FOUNDER_LOGIN_PATH = "/__mysticos/zalo/founder-login"',
  },
  {
    route: "/__mysticos/council/reality-proof-verification",
    source: "tools/reality-proof-council-bridge/handler.ts",
    evidence: '"/__mysticos/council/reality-proof-verification"',
  },
  {
    route: "/__mysticos/excel-encryption/inspect",
    source: "tools/excel-encryption-server/start.mjs",
    evidence: 'operation === BASE_PATH + "/inspect"',
  },
  {
    route: "/__mysticos/excel-encryption/encrypt",
    source: "tools/excel-encryption-server/start.mjs",
    evidence: 'operation === BASE_PATH + "/encrypt"',
  },
  {
    route: "/__mysticos/excel-encryption/decrypt",
    source: "tools/excel-encryption-server/start.mjs",
    evidence: 'operation === BASE_PATH + "/decrypt"',
  },
  {
    route: "/__mysticos/excel-csdl/lookup",
    source: "tools/excel-csdl-server/CsdlHttpServer.ts",
    evidence: 'const PATH = "/__mysticos/excel-csdl/lookup"',
  },
  {
    route: "/__mysticos/founder-auth/zalo-step-up",
    source: "tools/auth-contracts/FounderStepUpServiceRequest.ts",
    evidence: 'FOUNDER_STEP_UP_SERVICE_PATH = "/__mysticos/founder-auth/zalo-step-up"',
  },
  {
    route: "/__mysticos/founder-auth/zalo-login",
    source: "tools/founder-auth-server/FounderAuthenticationHttpHandler.ts",
    evidence: 'FOUNDER_AUTH_ZALO_LOGIN_PATH = "/__mysticos/founder-auth/zalo-login"',
  },
  {
    route: "/__mysticos/reality-proof/challenge",
    source: "tools/reality-proof-verifier/start.ts",
    evidence: 'path !== prefix + "/challenge"',
  },
  {
    route: "/__mysticos/reality-proof/attest",
    source: "tools/reality-proof-verifier/start.ts",
    evidence: 'path !== prefix + "/attest"',
  },
  {
    route: "/__mysticos/council/code-evidence",
    source: "vite.config.ts",
    evidence: '"/__mysticos/council/code-evidence"',
  },
  {
    route: "/__mysticos/council/reality-inspection",
    source: "vite.config.ts",
    evidence: '"/__mysticos/council/reality-inspection"',
  },
];

export function validateProductionApiRouteSourceMap(sourceFiles) {
  const issues = [];
  for (const item of routeSourceEvidence) {
    const source = sourceFiles[item.source];
    if (typeof source !== "string") {
      issues.push("source file unavailable for " + item.route + ": " + item.source);
    } else if (!includesSourceEvidence(source, item.evidence)) {
      issues.push("source evidence missing for " + item.route + " in " + item.source);
    }
  }
  return {
    status: issues.length === 0 ? "PASS" : "BLOCKED",
    checkedRoutes: routeSourceEvidence.length,
    issues,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sourceFiles = Object.fromEntries(
    [...new Set(routeSourceEvidence.map((item) => item.source))].map((path) => {
      try {
        return [path, readFileSync(resolve(repoRoot, path), "utf8")];
      } catch {
        return [path, null];
      }
    }),
  );
  const report = validateProductionApiRouteSourceMap(sourceFiles);
  console.log("MysticOS Production API Route Source Map - VALIDATION (READ ONLY)");
  console.log(
    "[INFO] Reads only the explicitly mapped tracked source files; no network, process, secret, service or machine operations.",
  );
  for (const issue of report.issues) console.log("[BLOCKED] " + issue);
  console.log("[" + report.status + "] " + report.checkedRoutes + " mapped route declarations checked.");
  process.exit(report.status === "PASS" ? 0 : 2);
}

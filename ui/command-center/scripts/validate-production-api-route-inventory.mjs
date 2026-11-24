import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");

function sectionContent(document, heading) {
  const start = document.indexOf("## " + heading);
  if (start < 0) return "";
  const next = document.indexOf("\n## ", start + 1);
  return document.slice(start, next < 0 ? undefined : next);
}

function parseTable(section) {
  const lines = section.split("\n");
  const headerIndex = lines.findIndex(line => line.trim().startsWith("|") && line.trim().endsWith("|"));
  if (headerIndex < 0) return { headers: [], rows: [] };
  const headers = lines[headerIndex].split("|").slice(1, -1).map(value => value.trim());
  const rows = [];
  for (const line of lines.slice(headerIndex + 1)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || !trimmed.endsWith("|")) {
      if (rows.length) break;
      continue;
    }
    if (trimmed.split("|").slice(1, -1).every(cell => /^[\s: -]+$/.test(cell))) continue;
    const cells = trimmed.split("|").slice(1, -1).map(value => value.trim().split(String.fromCharCode(96)).join(""));
    if (cells.length === headers.length) rows.push(Object.fromEntries(headers.map((header, index) => [header, cells[index]])));
  }
  return { headers, rows };
}

export function validateProductionApiRouteInventory(document) {
  const issues = [];
  const normalized = document.split(String.fromCharCode(96)).join("");
  if (!normalized.includes("# MysticOS Production API Route Inventory")) issues.push("missing canonical inventory title");
  if (!normalized.includes("Status: inventory-only; no production routes approved")) issues.push("inventory must remain explicitly unapproved");
  const policyChecks = [
    ["Deny every API route at the production edge until an individual route receives a separate review and approval", "missing deny-by-default API policy"],
    ["Deny all /_ops/* health and readiness paths from browser/public ingress", "missing loopback-only health ingress denial"],
    ["Deny unknown paths, methods, encoded aliases, and catch-all proxying", "missing unknown-path and method denial"],
    ["Do not create a broad /__mysticos/* reverse proxy", "missing broad MysticOS proxy denial"],
    ["Never expose Node listener ports", "missing Node listener isolation policy"]
  ];
  for (const [phrase, issue] of policyChecks) if (!normalized.includes(phrase)) issues.push(issue);

  const tables = [
    { heading: "2. Browser-facing route candidates — not approved", headers: ["Route", "Methods", "Owner", "Edge disposition"], minimum: 14 },
    { heading: "3. Internal service-to-service routes — never browser/public ingress", headers: ["Route", "Method", "Owner", "Edge disposition"], minimum: 4 },
    { heading: "4. Development-only Vite middleware — no production route", headers: ["Route", "Method", "Owner", "Edge disposition"], minimum: 2 }
  ];
  const seen = new Set();
  const counts = {};
  for (const table of tables) {
    const section = sectionContent(normalized, table.heading);
    if (!section) {
      issues.push("missing section: " + table.heading);
      counts[table.heading] = 0;
      continue;
    }
    const parsed = parseTable(section);
    const missing = table.headers.filter(header => !parsed.headers.includes(header));
    if (missing.length) issues.push("section " + table.heading + " missing columns: " + missing.join(", "));
    counts[table.heading] = parsed.rows.length;
    if (parsed.rows.length < table.minimum) issues.push("section " + table.heading + " has " + parsed.rows.length + " routes; expected at least " + table.minimum);
    for (const row of parsed.rows) {
      const route = row.Route ?? "";
      const methodText = row.Methods ?? row.Method ?? "";
      const owner = row.Owner ?? "";
      const disposition = row["Edge disposition"] ?? "";
      if (!route.startsWith("/") || route.includes(" ")) issues.push("invalid route path: " + route);
      const methods = methodText.split(",").map(value => value.trim());
      if (!methods.length || methods.some(method => !method || method !== method.toUpperCase() || !/^[A-Z]+$/.test(method))) {
        issues.push("invalid HTTP method for " + route + ": " + methodText);
      }
      if (!owner) issues.push("missing route owner: " + route);
      if (!(disposition.startsWith("DENY") || disposition.startsWith("DO NOT ROUTE"))) {
        issues.push("route is not explicitly denied: " + route);
      }
      for (const method of methods) {
        const key = method + " " + route;
        if (seen.has(key)) issues.push("duplicate route/method: " + key);
        seen.add(key);
      }
    }
  }

  const healthSection = sectionContent(normalized, "5. Operator health endpoints — loopback only");
  if (!healthSection || !healthSection.includes("GET /_ops/live") ||
      !healthSection.includes("GET /_ops/ready") || (!healthSection.toLowerCase().includes("loopback") || !healthSection.includes("deny them at browser ingress"))) {
    issues.push("operator health endpoints are not explicitly documented as loopback-only");
  }
  return { status: issues.length === 0 ? "PASS" : "BLOCKED", routeCount: seen.size, sectionCounts: counts, issues };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const document = (() => {
    try { return readFileSync(resolve(repoRoot, "docs/PRODUCTION_API_ROUTE_INVENTORY.md"), "utf8"); }
    catch { return ""; }
  })();
  const report = validateProductionApiRouteInventory(document);
  console.log("MysticOS Production API Route Inventory - VALIDATION (READ ONLY)");
  console.log("[INFO] Reads only the tracked Markdown route inventory; performs no network, process, secret, service or machine operations.");
  for (const [section, count] of Object.entries(report.sectionCounts)) console.log("[INFO] " + section + ": " + count + " rows");
  for (const issue of report.issues) console.log("[BLOCKED] " + issue);
  console.log("[" + report.status + "] " + report.routeCount + " unique route/method entries checked.");
  process.exit(report.status === "PASS" ? 0 : 2);
}

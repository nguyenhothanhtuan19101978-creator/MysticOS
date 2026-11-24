import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");

function sectionContent(document, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = new RegExp("^## " + escaped + "\\s*$([\\s\\S]*?)(?=^## |\\s*$)", "m").exec(document);
  return match?.[1] ?? "";
}

function parseTable(section) {
  const lines = section.split(/\\r?\\n/);
  const headerIndex = lines.findIndex(line => /^\\|.*\\|$/.test(line.trim()));
  if (headerIndex < 0) return { headers: [], rows: [] };
  const headers = lines[headerIndex].split("|").slice(1, -1).map(value => value.trim());
  const rows = [];
  for (const line of lines.slice(headerIndex + 1)) {
    const trimmed = line.trim();
    if (!/^\\|.*\\|$/.test(trimmed)) {
      if (rows.length) break;
      continue;
    }
    if (/^\\|[\\s:|-]+\\|$/.test(trimmed)) continue;
    const cells = trimmed.split("|").slice(1, -1).map(value => value.trim().replace(new RegExp(String.fromCharCode(96), "g"), ""));
    if (cells.length === headers.length) rows.push(Object.fromEntries(headers.map((header, index) => [header, cells[index]])));
  }
  return { headers, rows };
}

export function validateProductionApiRouteInventory(document) {
  const issues = [];
  const normalized = document.replace(new RegExp(String.fromCharCode(96), "g"), "");
  if (!/^# MysticOS Production API Route Inventory\\s*$/m.test(normalized)) issues.push("missing canonical inventory title");
  if (!/Status: inventory-only; no production routes approved/i.test(normalized)) issues.push("inventory must remain explicitly unapproved");
  const policyChecks = [
    [/Deny every API route at the production edge until an individual route receives a separate review and approval/i, "missing deny-by-default API policy"],
    [/Deny all \\/_ops\\/\\* health and readiness paths from browser\\/public ingress/i, "missing loopback-only health ingress denial"],
    [/Deny unknown paths, methods, encoded aliases, and catch-all proxying/i, "missing unknown-path and method denial"],
    [/Do not create a broad \\/__mysticos\\/\\* reverse proxy/i, "missing broad MysticOS proxy denial"],
    [/Never expose Node listener ports/i, "missing Node listener isolation policy"]
  ];
  for (const entry of policyChecks) if (!entry[0].test(normalized)) issues.push(entry[1]);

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
      if (!route.startsWith("/") || /\\s/.test(route)) issues.push("invalid route path: " + route);
      if (!/^[A-Z]+(?:,\\s*[A-Z]+)*$/.test(methodText)) issues.push("invalid HTTP method for " + route + ": " + methodText);
      if (!owner) issues.push("missing route owner: " + route);
      if (!/^(?:DENY|DO NOT ROUTE)\\b/i.test(disposition)) issues.push("route is not explicitly denied: " + route);
      for (const method of methodText.split(/,\\s*/)) {
        const key = method + " " + route;
        if (seen.has(key)) issues.push("duplicate route/method: " + key);
        seen.add(key);
      }
    }
  }

  const healthSection = sectionContent(normalized, "5. Operator health endpoints — loopback only");
  if (!healthSection || !/six Node services[\\s\\S]*?GET \\/_ops\\/live and \\/_ops\\/ready[\\s\\S]*?loopback-only/i.test(healthSection)) {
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

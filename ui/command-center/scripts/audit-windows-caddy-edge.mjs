import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");

function readUtf8(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return "";
  }
}

export function assessCaddyEdge({
  manifest,
  localSetupScript,
  designDocument,
  packageJson,
  routeInventoryDocument = "",
}) {
  const caddy = manifest?.services?.find(
    (service) => service.id === "MysticOS-Caddy",
  );
  const artifact = caddy?.executable?.artifact ?? {};
  const artifactPinned =
    artifact.name === "Caddy" &&
    artifact.version === "2.11.9" &&
    artifact.platform === "windows-amd64" &&
    artifact.archive?.fileName === "caddy_2.11.9_windows_amd64.zip" &&
    /^[a-f0-9]{64}$/i.test(artifact.archive?.sha256 ?? "") &&
    /^[a-f0-9]{128}$/i.test(artifact.archive?.sha512 ?? "") &&
    artifact.binary?.fileName === "caddy.exe" &&
    /^[a-f0-9]{64}$/i.test(artifact.binary?.sha256 ?? "") &&
    artifact.signedManifest?.fileName === "caddy_2.11.9_checksums.txt" &&
    artifact.signedManifest?.archiveSha512 === artifact.archive?.sha512 &&
    artifact.signedManifest?.signatureStatus === "verified" &&
    artifact.signature?.method === "Sigstore cosign verify-blob" &&
    artifact.signature?.status === "verified" &&
    artifact.signature?.cosignVersion === "3.1.7" &&
    artifact.signature?.certificateIdentity ===
      "https://github.com/caddyserver/caddy/.github/workflows/release.yml@refs/tags/v2.11.9" &&
    artifact.signature?.oidcIssuer ===
      "https://token.actions.githubusercontent.com";
  const executableIdentityEstablished =
    typeof caddy?.executable?.runtime === "string" &&
    typeof caddy?.executable?.entryPoint === "string" &&
    typeof caddy?.executable?.packageScript === "string";
  const localProfileRefusesProduction =
    /NODE_ENV\s*-eq\s*'production'/.test(localSetupScript) &&
    /MYSTICOS_ENVIRONMENT\s*-eq\s*'production'/.test(localSetupScript);
  const localProfileIsLoopbackOnly =
    /https:\/\/localhost:5173/.test(localSetupScript) &&
    /bind 127\.0\.0\.1/.test(localSetupScript) &&
    /reverse_proxy 127\.0\.0\.1:5174/.test(localSetupScript);
  const noCaddyPackageScript = !Object.entries(packageJson?.scripts ?? {}).some(
    ([name, value]) =>
      /caddy.*(?:service|install|start)|(?:service|install|start).*caddy/i.test(
        name + " " + value,
      ),
  );
  const canonicalHostSelected =
    /Canonical hostname[\s\S]{0,700}(?:selected|approved):\s*[^\s<]+/i.test(
      designDocument,
    );
  const ingressSelected =
    /(?:selected|approved) ingress(?: method| topology)?\s*:\s*(?:direct edge|managed tunnel)/i.test(
      designDocument,
    );
  // Markdown code spans are presentation, not part of the policy wording.
  const normalizedRouteInventory = routeInventoryDocument.replace(/`/g, "");
  const routeInventoryReady =
    /^# MysticOS Production API Route Inventory/m.test(
      normalizedRouteInventory,
    ) &&
    /Status: inventory-only; no production routes approved/i.test(
      normalizedRouteInventory,
    ) &&
    /^\| Route \| Methods \| Owner \|/m.test(normalizedRouteInventory) &&
    /Deny every API route at the production edge until an individual route receives a separate review and approval/i.test(
      normalizedRouteInventory,
    ) &&
    /Deny all \/_ops\/\* health and readiness paths from browser\/public ingress/i.test(
      normalizedRouteInventory,
    ) &&
    /Deny unknown paths, methods, encoded aliases, and catch-all proxying/i.test(
      normalizedRouteInventory,
    ) &&
    /Do not create a broad \/__mysticos\/\* reverse proxy/i.test(
      normalizedRouteInventory,
    ) &&
    /Never expose Node listener ports/i.test(normalizedRouteInventory);
  const staticSpaOnlyPolicy =
    /Serve only the reviewed static production SPA artifact/i.test(
      normalizedRouteInventory,
    ) && /exact static-only route policy/i.test(normalizedRouteInventory);
  const routeRows = normalizedRouteInventory
    .split(/\r?\n/)
    .filter((line) => /^\|\s*\/__mysticos\//.test(line.trim()));
  const allMappedRoutesDenied =
    routeRows.length >= 1 &&
    routeRows.every((line) => {
      const cells = line.split("|").map((cell) => cell.trim());
      const disposition = cells.at(-2) ?? "";
      return /^(?:DENY|DO NOT ROUTE)\b/i.test(disposition);
    });
  const gates = [
    {
      name: "productionArtifactPin",
      status: artifactPinned ? "PASS" : "BLOCKED",
      detail: artifactPinned
        ? "Caddy v2.11.9 archive, binary hashes and Sigstore verification evidence are pinned."
        : "Caddy release artifact verification metadata is incomplete or inconsistent.",
    },
    {
      name: "productionExecutableIdentity",
      status: executableIdentityEstablished ? "PASS" : "BLOCKED",
      detail: executableIdentityEstablished
        ? "Caddy executable entry point and package script are established."
        : "Artifact is pinned, but production executable entry point and package script remain unresolved.",
    },
    {
      name: "localProfileProductionGuard",
      status: localProfileRefusesProduction ? "PASS" : "BLOCKED",
      detail: localProfileRefusesProduction
        ? "Local HTTPS setup explicitly refuses production environments."
        : "Local HTTPS setup lacks a complete production refusal guard.",
    },
    {
      name: "localProfileLoopbackIsolation",
      status: localProfileIsLoopbackOnly ? "PASS" : "BLOCKED",
      detail: localProfileIsLoopbackOnly
        ? "The local profile is localhost:5173 -> 127.0.0.1:5174 and binds only to loopback."
        : "The local profile's bind or upstream is not proven loopback-only.",
    },
    {
      name: "productionPackageLifecycle",
      status: noCaddyPackageScript ? "PASS" : "BLOCKED",
      detail: noCaddyPackageScript
        ? "No Caddy install/start service package script is present."
        : "A Caddy package lifecycle script exists and requires separate review.",
    },
    {
      name: "canonicalHostname",
      status: canonicalHostSelected ? "PASS" : "BLOCKED",
      detail: canonicalHostSelected
        ? "A canonical hostname is explicitly selected in the design record."
        : "Canonical production hostname is not selected.",
    },
    {
      name: "ingressTopology",
      status: ingressSelected ? "PASS" : "BLOCKED",
      detail: ingressSelected
        ? "A production ingress topology is explicitly selected."
        : "Direct edge versus managed tunnel/protected edge remains undecided.",
    },
    {
      name: "productionRouteInventoryEvidence",
      status: routeInventoryReady ? "PASS" : "BLOCKED",
      detail: routeInventoryReady
        ? "A structured source-backed inventory documents deny-by-default edge policy; no production routes are approved."
        : "The route inventory is missing its structured table or one or more explicit deny-by-default edge controls.",
    },
    {
      name: "staticSpaOnlyPolicy",
      status: staticSpaOnlyPolicy ? "PASS" : "BLOCKED",
      detail: staticSpaOnlyPolicy
        ? "The inventory limits the edge to the reviewed static SPA artifact."
        : "Static SPA-only serving policy is missing or incomplete.",
    },
    {
      name: "allMappedRoutesDenied",
      status: allMappedRoutesDenied ? "PASS" : "BLOCKED",
      detail: allMappedRoutesDenied
        ? routeRows.length +
          " mapped API route rows are explicitly DENY or DO NOT ROUTE."
        : "At least one mapped API route is missing or lacks an explicit DENY / DO NOT ROUTE disposition.",
    },
    {
      name: "productionHealthContract",
      status: caddy?.healthProbe?.status === "implemented" ? "PASS" : "BLOCKED",
      detail:
        caddy?.healthProbe?.status === "implemented"
          ? "Caddy health contract is marked implemented."
          : "Caddy live/ready health contract remains unsupported.",
    },
  ];
  return {
    serviceId: caddy?.id ?? "MysticOS-Caddy",
    manifestStatus: manifest?.status ?? "unknown",
    overallStatus: gates.every((gate) => gate.status === "PASS")
      ? "PASS"
      : "BLOCKED",
    localDevelopmentProfile:
      localProfileRefusesProduction && localProfileIsLoopbackOnly
        ? "ISOLATED"
        : "REVIEW_REQUIRED",
    gates,
  };
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const manifest = JSON.parse(
    readUtf8(resolve(repoRoot, "config/windows-services.manifest.json")) ||
      "{}",
  );
  const localSetupScript = readUtf8(
    resolve(repoRoot, "scripts/mysticos-https-local.ps1"),
  );
  const designDocument = readUtf8(
    resolve(repoRoot, "docs/WINDOWS_11_OPERATIONS_MANAGER_DESIGN.md"),
  );
  const packageJson = JSON.parse(
    readUtf8(resolve(repoRoot, "package.json")) || "{}",
  );
  const routeInventoryDocument = readUtf8(
    resolve(repoRoot, "docs/PRODUCTION_API_ROUTE_INVENTORY.md"),
  );
  const report = assessCaddyEdge({
    manifest,
    localSetupScript,
    designDocument,
    packageJson,
    routeInventoryDocument,
  });
  console.log(
    "MysticOS Windows Operations Manager - CADDY EDGE AUDIT (READ ONLY)",
  );
  console.log(
    "[INFO] Reads only tracked manifest, local setup script, package metadata and design documentation.",
  );
  console.log(
    "[INFO] Does not inspect binaries, local ignored Caddy config, certificates, private keys, credentials, runtime environments, processes or listeners.",
  );
  console.log(
    "[INFO] No Caddy command is executed; no config, DNS, firewall, service or network state is changed.",
  );
  console.log(
    "[INFO] Local development profile: " + report.localDevelopmentProfile,
  );
  for (const gate of report.gates)
    console.log("[" + gate.status + "] " + gate.name + ": " + gate.detail);
  console.log(
    "[BLOCKED] Production Caddy edge status: " +
      report.overallStatus +
      ". SCM installation and production activation remain unauthorized.",
  );
  process.exit(report.overallStatus === "PASS" ? 0 : 2);
}

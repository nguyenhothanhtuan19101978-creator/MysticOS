import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDirectory, "..");
const manifestPath = resolve(repoRoot, "config", "windows-services.manifest.json");
const EXPECTED_IDS = ["MysticOS-Caddy", "MysticOS-FounderAuth", "MysticOS-ZaloAuth", "MysticOS-RealityVerifier", "MysticOS-CouncilBridge", "MysticOS-ExcelEncryption", "MysticOS-ExcelCsdl"];
const LOOPBACK_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);
const LIVE_BODY = JSON.stringify({ status: "live" });
const READY_BODY = JSON.stringify({ status: "ready" });
const NOT_READY_BODY = JSON.stringify({ status: "not_ready" });
const CONTENT_TYPE = "application/json; charset=utf-8";

export function validateServiceManifest(manifest, root = repoRoot) {
  const errors = [];
  const warnings = [];
  const error = message => errors.push(message);
  const warn = message => warnings.push(message);
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    return { errors: ["Manifest root must be an object."], warnings };
  }
  if (manifest.manifestVersion !== 1) error("manifestVersion must be 1.");
  if (manifest.manifestId !== "mysticos-windows-services") error("manifestId is not recognized.");
  if (manifest.status !== "staging-inventory-not-installable") error("Manifest must remain explicitly non-installable staging inventory.");
  if (manifest.policy?.loopbackOnly !== true || manifest.policy?.environmentValuesIncluded !== false ||
      manifest.policy?.installAuthorized !== false || manifest.policy?.productionActivationAuthorized !== false) {
    error("Manifest policy must preserve loopback-only, names-only, non-authorized staging posture.");
  }
  if (!Number.isInteger(manifest.policy?.healthMonitorIntervalSeconds) ||
      manifest.policy.healthMonitorIntervalSeconds < 5 ||
      manifest.policy.healthMonitorIntervalSeconds > 3600) {
    error("healthMonitorIntervalSeconds must be an integer between 5 and 3600.");
  }

  const adapter = manifest.serviceAdapter;
  const expectedAdapterScope = ["MysticOS-FounderAuth", "MysticOS-ZaloAuth"];
  if (!adapter || typeof adapter !== "object" || Array.isArray(adapter)) {
    error("serviceAdapter metadata is required.");
  } else {
    if (adapter.name !== "WinSW" || adapter.version !== "2.15.0" ||
        adapter.releaseCommit !== "944f999" || adapter.license !== "MIT") {
      error("serviceAdapter must pin the reviewed WinSW 2.15.0 release.");
    }
    if (adapter.status !== "pinned-candidate-needs-M2-framework-and-runtime-validation") {
      error("serviceAdapter must remain a non-installable candidate until M2 validation passes.");
    }
    if (JSON.stringify(adapter.scope) !== JSON.stringify(expectedAdapterScope)) {
      error("serviceAdapter scope must be exactly Founder Auth and Zalo Auth.");
    }
    const packageMetadata = adapter.package;
    if (!packageMetadata || typeof packageMetadata !== "object" ||
        packageMetadata.format !== "nupkg" ||
        packageMetadata.url !== "https://github.com/winsw/winsw/releases/download/v2.15.0/WinSW.2.15.0.nupkg" ||
        packageMetadata.sha256 !== "98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e" ||
        packageMetadata.executablePath !== "lib/net462-full/WinSW.NET462.exe" ||
        packageMetadata.targetFramework !== "net462" ||
        packageMetadata.minimumWindowsFramework !== "4.6.2" ||
        packageMetadata.architecture !== "x64") {
      error("serviceAdapter package must pin the verified x64 WinSW .NET Framework executable and package digest.");
    }
    if (adapter.accountProvisioning !== "interactive-prompt" ||
        adapter.credentialsEmbeddedInXml !== false ||
        adapter.installAuthorized !== false) {
      error("serviceAdapter must require interactive account prompting, exclude XML credentials, and remain non-installable.");
    }
  }

  if (!Array.isArray(manifest.services)) {
    error("services must be an array.");
    return { errors, warnings };
  }
  const ids = manifest.services.map(service => service?.id);
  if (new Set(ids).size !== ids.length) error("Service IDs must be unique.");
  if (JSON.stringify([...ids].sort()) !== JSON.stringify([...EXPECTED_IDS].sort())) {
    error("Manifest must contain exactly the seven reserved MysticOS service IDs.");
  }
  const byId = new Map(manifest.services.map(service => [service?.id, service]));
  let packageJson;
  try { packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")); }
  catch { error("Command Center package.json could not be parsed."); }

  for (const service of manifest.services) {
    if (!service || typeof service !== "object") { error("Every service entry must be an object."); continue; }
    const prefix = service.id ?? "(unknown service)";
    if (typeof service.purpose !== "string" || !service.purpose.trim()) error(`${prefix}: purpose is required.`);
    if (typeof service.classification !== "string" || !service.classification.trim()) error(`${prefix}: classification is required.`);
    if (typeof service.activation !== "string" || !service.activation.trim()) error(`${prefix}: activation state is required.`);

    const executable = service.executable;
    if (!executable || typeof executable !== "object") {
      error(`${prefix}: executable identity is required.`);
    } else {
      if (executable.entryPoint !== null) {
        if (typeof executable.entryPoint !== "string" || executable.entryPoint.startsWith("/") ||
            executable.entryPoint.includes("..") || !existsSync(resolve(root, executable.entryPoint))) {
          error(`${prefix}: executable entryPoint must resolve to an existing repository file.`);
        }
      } else if (service.id !== "MysticOS-Caddy") error(`${prefix}: only Caddy may have an unresolved entryPoint.`);
      if (executable.packageScript !== null &&
          (typeof executable.packageScript !== "string" || !packageJson?.scripts?.[executable.packageScript])) {
        error(`${prefix}: packageScript must exist in package.json.`);
      }
    }

    const listener = service.listener;
    if (!listener || typeof listener !== "object") error(`${prefix}: listener metadata is required.`);
    else {
      if (listener.bindHost !== null && !LOOPBACK_HOSTS.has(listener.bindHost)) error(`${prefix}: bindHost must be loopback or null.`);
      if (listener.port !== null && (!Number.isInteger(listener.port) || listener.port < 1 || listener.port > 65535)) {
        error(`${prefix}: port must be null or a valid TCP port.`);
      }
      if ((listener.bindHost === null) !== (listener.port === null)) error(`${prefix}: bindHost and port must both be known or both be null.`);
      if (listener.portEnvironmentVariable !== undefined && !/^MYSTICOS_[A-Z0-9_]+$/.test(listener.portEnvironmentVariable)) {
        error(`${prefix}: invalid port environment-variable name.`);
      }
    }

    const envNames = service.environmentVariableNames;
    if (!Array.isArray(envNames) || envNames.some(name => typeof name !== "string" || !/^MYSTICOS_[A-Z0-9_]+$/.test(name))) {
      error(`${prefix}: environmentVariableNames must contain names only.`);
    }
    const envSet = new Set(Array.isArray(envNames) ? envNames : []);
    const sourceFiles = service.sourceFiles;
    let sourceText = "";
    if (!Array.isArray(sourceFiles) || sourceFiles.some(sourceFile =>
      typeof sourceFile !== "string" || sourceFile.startsWith("/") || sourceFile.includes(".."))) {
      error(`${prefix}: sourceFiles must contain safe repository-relative paths.`);
    } else {
      for (const sourceFile of sourceFiles) {
        try {
          sourceText += readFileSync(resolve(root, sourceFile), "utf8") + "\n";
        } catch {
          error(`${prefix}: source file does not exist or cannot be read: ${sourceFile}.`);
        }
      }
    }
    if (executable?.entryPoint && (!Array.isArray(sourceFiles) || !sourceFiles.includes(executable.entryPoint))) {
      error(`${prefix}: sourceFiles must include the executable entryPoint.`);
    }
    const sourceEnvNames = new Set(sourceText.match(/\bMYSTICOS_[A-Z0-9_]+\b/g) ?? []);
    const declaredEnvNames = new Set(Array.isArray(envNames) ? envNames : []);
    for (const name of sourceEnvNames) {
      if (!declaredEnvNames.has(name)) error(`${prefix}: source references undeclared environment variable ${name}.`);
    }
    for (const name of declaredEnvNames) {
      if (!sourceEnvNames.has(name)) error(`${prefix}: declared environment variable is not referenced by source: ${name}.`);
    }
    if (listener?.bindHost !== null && listener?.bindHost !== undefined && !sourceText.includes(listener.bindHost)) {
      error(`${prefix}: bindHost does not match the audited source files.`);
    }
    if (listener?.port !== null && listener?.port !== undefined && !sourceText.includes(String(listener.port))) {
      error(`${prefix}: default port does not match the audited source files.`);
    }
    if (listener?.portEnvironmentVariable && !sourceText.includes(listener.portEnvironmentVariable)) {
      error(`${prefix}: port environment variable is not referenced by source.`);
    }
    if (listener?.bindHostEnvironmentVariable && !sourceText.includes(listener.bindHostEnvironmentVariable)) {
      error(`${prefix}: bind-host environment variable is not referenced by source.`);
    }
    if (service.dataRoots !== undefined && !Array.isArray(service.dataRoots)) error(`${prefix}: dataRoots must be an array.`);
    for (const rootEntry of Array.isArray(service.dataRoots) ? service.dataRoots : []) {
      if (!rootEntry || typeof rootEntry !== "object" || typeof rootEntry.purpose !== "string" ||
          typeof rootEntry.pathEnvironmentVariable !== "string" || !envSet.has(rootEntry.pathEnvironmentVariable)) {
        error(`${prefix}: every data root must reference a declared environment-variable name.`);
      }
    }

    const dependencies = service.dependencies;
    if (!dependencies || !Array.isArray(dependencies.required) || !Array.isArray(dependencies.conditional)) {
      error(`${prefix}: dependency arrays are required.`);
    } else {
      for (const dependency of [...dependencies.required.map(serviceId => ({ serviceId })), ...dependencies.conditional]) {
        if (!byId.has(dependency?.serviceId) || dependency.serviceId === service.id) error(`${prefix}: dependency references an unknown or self service ID.`);
      }
    }

    const probe = service.healthProbe;
    if (!probe || typeof probe !== "object") error(`${prefix}: healthProbe metadata is required.`);
    else if (typeof probe.status !== "string") error(`${prefix}: health probe status must be a string.`);
    else if (probe.status === "unsupported") {
      if (probe.livePath !== null || probe.readyPath !== null) error(`${prefix}: unsupported probes must not advertise paths.`);
      warn(`${prefix}: health probe is unsupported.`);
    } else {
      if (probe.livePath !== "/_ops/live" || probe.readyPath !== "/_ops/ready") error(`${prefix}: implemented probes must use fixed health paths.`);
      if (probe.expectedLive?.status !== 200 || probe.expectedLive?.contentType !== CONTENT_TYPE || probe.expectedLive?.body !== LIVE_BODY) {
        error(`${prefix}: live response contract does not match the fixed schema.`);
      }
      if (probe.expectedReady?.status !== 200 || probe.expectedReady?.contentType !== CONTENT_TYPE || probe.expectedReady?.body !== READY_BODY) {
        error(`${prefix}: ready response contract does not match the fixed schema.`);
      }
      if (probe.expectedNotReady !== undefined &&
          (probe.expectedNotReady.status !== 503 || probe.expectedNotReady.contentType !== CONTENT_TYPE || probe.expectedNotReady.body !== NOT_READY_BODY)) {
        error(`${prefix}: not-ready response contract does not match the fixed schema.`);
      }
      if (!probe.status.includes("verified") && !probe.status.includes("no-focused-http-test")) {
        error(`${prefix}: health probe verification status must be explicit.`);
      }
    }
    for (const field of ["timeoutMs", "startupGraceMs", "failureThreshold"]) {
      const value = probe?.[field];
      if (value !== null && value !== undefined && (!Number.isInteger(value) || value < 1)) {
        error(`${prefix}: ${field} must be null or a positive integer.`);
      }
      if (value === null || value === undefined) warn(`${prefix}: ${field} is unset; supervisor timing policy is not yet approved.`);
    }
  }
  return { errors, warnings };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  let manifest;
  try { manifest = JSON.parse(readFileSync(manifestPath, "utf8")); }
  catch { console.error("[BLOCKED] Windows service manifest is missing or invalid JSON."); process.exit(2); }
  const result = validateServiceManifest(manifest);
  for (const message of result.errors) console.error(`[FAIL] ${message}`);
  for (const message of result.warnings) console.log(`[WARN] ${message}`);
  if (result.errors.length > 0) {
    console.error(`[BLOCKED] Manifest validation found ${result.errors.length} structural issue(s).`);
    process.exit(2);
  }
  console.log(`[PASS] Manifest structure validated for ${manifest.services.length} reserved services.`);
  console.log("[INFO] Read-only validation only; no services were started, installed, or contacted.");
  if (result.warnings.length > 0) console.log(`[INFO] ${result.warnings.length} unresolved policy item(s) remain; this manifest is not installable.`);
}

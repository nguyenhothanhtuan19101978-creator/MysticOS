import { spawn, spawnSync } from "node:child_process";
import { createConnection, createServer, isIP } from "node:net";
import { createPrivateKey, createPublicKey } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { connect as connectTls } from "node:tls";
import {
  resolveServicePort,
  resolveServicePorts,
} from "./services.manifest.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const packageJson = JSON.parse(
  readFileSync(resolve(root, "package.json"), "utf8"),
);
const mode = process.argv[2] ?? "start";
const founderAuthVariables = [
  "MYSTICOS_FOUNDER_AUTH_ALLOWED_ORIGINS",
  "MYSTICOS_FOUNDER_AUTH_TRUSTED_PROXY_ADDRESSES",
  "MYSTICOS_FOUNDER_CREDENTIAL_FILE",
  "MYSTICOS_FOUNDER_IDENTITY_REGISTRY_DB_PATH",
  "MYSTICOS_FOUNDER_AUTH_SESSION_DB_PATH",
  "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY",
  "MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY",
  "MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH",
];
const zaloVariables = [
  "MYSTICOS_ZALO_APP_ID",
  "MYSTICOS_ZALO_APP_SECRET_KEY",
  "MYSTICOS_ZALO_REDIRECT_URI",
  "MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS",
  "MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES",
];
const proofVariables = [
  "MYSTICOS_REALITY_TARGET_URL",
  "MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS",
  "MYSTICOS_REALITY_PRIVATE_KEY_PEM",
  "MYSTICOS_REALITY_ACCESS_TOKEN",
  "MYSTICOS_REALITY_NONCE_DB_PATH",
  "MYSTICOS_REALITY_EXPECTED_FINGERPRINT",
  "MYSTICOS_REALITY_PUBLIC_KEY_PEM",
  "MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS",
];
const children = [];
let stopping = false;

function log(message) {
  console.log("[mysticos-bootstrap] " + message);
}
function fail(message) {
  throw new Error(message);
}
function run(command, args) {
  const npmCli = resolve(
    dirname(process.execPath),
    "node_modules/npm/bin/npm-cli.js",
  );
  const executable =
    process.platform === "win32" && command === "npm.cmd"
      ? process.execPath
      : command;
  const executableArgs =
    executable === process.execPath ? [npmCli, ...args] : args;

  const result = spawnSync(executable, executableArgs, {
    cwd: root,
    encoding: "utf8",
    windowsHide: true,
    shell: false,
  });

  if (result.error) fail(result.error.message);
  if (result.status !== 0)
    fail((result.stderr || result.stdout || command + " failed").trim());
  return (result.stdout ?? "").trim();
}
function assertRuntime() {
  const node = process.versions.node;
  if (!/^24\.18\./.test(node))
    fail("Node.js 24.18.x is required by package.json; detected " + node);
  const npm = run(process.platform === "win32" ? "npm.cmd" : "npm", [
    "--version",
  ]);
  if (!/^11\.16\./.test(npm))
    fail("npm 11.16.x is required by package.json; detected " + npm);
  if (!existsSync(resolve(root, "node_modules")))
    fail(
      "node_modules is missing. Install dependencies with the repository's locked npm version first.",
    );
  if (packageJson.packageManager !== "npm@11.16.0")
    fail("package.json packageManager must remain npm@11.16.0.");
  run("git", ["rev-parse", "--show-toplevel"]);
  log(
    "Runtime and repository checks passed (Node " +
      node +
      ", npm " +
      npm +
      ").",
  );
}
function loadProofConfig(servicePorts) {
  const present = proofVariables.filter((name) =>
    Boolean(process.env[name]?.trim()),
  );
  if (present.length === 0) {
    if (process.env.VITE_MYSTICOS_REALITY_PROOF_DEV_BRIDGE === "true") {
      fail(
        "VITE_MYSTICOS_REALITY_PROOF_DEV_BRIDGE is enabled but Reality Proof server configuration is absent.",
      );
    }
    log(
      "Reality Proof authority is not configured; continuing in fail-closed development mode. Council evidence must not be treated as authoritative.",
    );
    return null;
  }
  const missing = proofVariables.filter((name) => !process.env[name]?.trim());
  if (missing.length)
    fail(
      "Reality Proof configuration is partial. Missing variables: " +
        missing.join(", "),
    );
  const target = new URL(process.env.MYSTICOS_REALITY_TARGET_URL);
  if (
    !["http:", "https:"].includes(target.protocol) ||
    target.username ||
    target.password ||
    target.hash
  ) {
    fail(
      "MYSTICOS_REALITY_TARGET_URL must be a valid HTTP(S) URL without credentials or fragment.",
    );
  }
  const hosts = process.env.MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS.split(",")
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
  if (!hosts.includes(target.hostname.toLowerCase()))
    fail(
      "MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS must include the exact target hostname.",
    );
  if (
    !/^[a-f0-9]{64}$/i.test(process.env.MYSTICOS_REALITY_EXPECTED_FINGERPRINT)
  )
    fail(
      "MYSTICOS_REALITY_EXPECTED_FINGERPRINT must be a 64-character SHA-256 hex digest.",
    );
  if (process.env.MYSTICOS_REALITY_ACCESS_TOKEN.length < 32)
    fail("MYSTICOS_REALITY_ACCESS_TOKEN must contain at least 32 characters.");
  const privateKey = createPrivateKey(
    process.env.MYSTICOS_REALITY_PRIVATE_KEY_PEM.replace(/\\n/g, "\n"),
  );
  const publicKey = createPublicKey(
    process.env.MYSTICOS_REALITY_PUBLIC_KEY_PEM.replace(/\\n/g, "\n"),
  );
  const derived = createPublicKey(privateKey).export({
    type: "spki",
    format: "der",
  });
  const supplied = publicKey.export({ type: "spki", format: "der" });
  if (!derived.equals(supplied))
    fail(
      "Reality Proof public key does not match the configured private signing key.",
    );
  const origins =
    process.env.MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS.split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  if (!origins.includes(target.origin))
    fail(
      "MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS must include the exact target origin " +
        target.origin +
        ".",
    );
  for (const value of origins) {
    const origin = new URL(value);
    if (
      origin.origin !== value ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash ||
      origin.username ||
      origin.password
    ) {
      fail("Council bridge allowed origins must be exact origin URLs.");
    }
    if (
      origin.protocol === "http:" &&
      !["localhost", "127.0.0.1", "::1"].includes(origin.hostname)
    ) {
      fail("Plain HTTP is allowed only for loopback Council bridge origins.");
    }
  }
  const { verifierPort, bridgePort } = servicePorts;
  if (verifierPort !== resolveServicePort("reality-proof-verifier")) {
    log(
      "Reality Proof verifier port resolved to " +
        verifierPort +
        " by the service manifest to avoid the Vite port collision.",
    );
  }
  for (const [label, port] of [
    ["verifier", verifierPort],
    ["Council bridge", bridgePort],
  ]) {
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      fail("Reality Proof " + label + " port must be a valid TCP port.");
  }
  if (verifierPort === bridgePort)
    fail("Reality Proof verifier and Council bridge must use different ports.");
  return { verifierPort, bridgePort };
}
function loadZaloConfig() {
  const present = zaloVariables.filter((name) =>
    Boolean(process.env[name]?.trim()),
  );
  if (present.length === 0) {
    log(
      "Zalo Login is not configured; continuing without the optional Zalo auth service.",
    );
    return null;
  }
  const missing = zaloVariables.filter((name) => !process.env[name]?.trim());
  if (missing.length)
    fail(
      "Zalo Login configuration is partial. Missing variables: " +
        missing.join(", "),
    );
  if (!/^[0-9]{1,32}$/.test(process.env.MYSTICOS_ZALO_APP_ID))
    fail("MYSTICOS_ZALO_APP_ID must be numeric.");
  const secretLength = process.env.MYSTICOS_ZALO_APP_SECRET_KEY.length;
  if (secretLength < 16 || secretLength > 1024)
    fail("MYSTICOS_ZALO_APP_SECRET_KEY must contain 16 to 1024 characters.");
  const callbackValue = process.env.MYSTICOS_ZALO_REDIRECT_URI;
  const callback = new URL(callbackValue);
  if (
    callback.protocol !== "https:" ||
    callback.origin === "null" ||
    callback.pathname !== "/__mysticos/zalo/callback" ||
    callback.search ||
    callback.hash ||
    callback.username ||
    callback.password ||
    callback.href !== callbackValue
  ) {
    fail(
      "MYSTICOS_ZALO_REDIRECT_URI must be the exact HTTPS /__mysticos/zalo/callback URL.",
    );
  }
  const origins = process.env.MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS.split(",").map(
    (x) => x.trim(),
  );
  if (origins.some((x) => !x))
    fail("Zalo allowed-origin list contains an empty entry.");
  if (!origins.includes(callback.origin))
    fail(
      "MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS must include the callback origin.",
    );
  for (const value of origins) {
    const origin = new URL(value);
    const loopbackHttp =
      origin.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname);
    if (
      (!loopbackHttp && origin.protocol !== "https:") ||
      origin.origin !== value ||
      origin.pathname !== "/" ||
      origin.search ||
      origin.hash ||
      origin.username ||
      origin.password
    ) {
      fail(
        "Zalo allowed origins must be exact HTTPS origins (HTTP only for loopback development).",
      );
    }
  }
  const proxies = process.env.MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES.split(
    ",",
  ).map((x) => x.trim());
  if (proxies.some((x) => !x || isIP(x) === 0 || x.startsWith("::ffff:"))) {
    fail("Zalo trusted proxies must be normalized IP literals.");
  }
  if (!proxies.some((x) => ["127.0.0.1", "::1"].includes(x)))
    fail(
      "Zalo trusted proxy addresses must include the local loopback reverse proxy.",
    );
  if (process.env.MYSTICOS_ZALO_AUTH_DB_PATH?.trim() === ":memory:")
    fail(
      "MYSTICOS_ZALO_AUTH_DB_PATH must point to persistent storage, not :memory:.",
    );
  const portValue = process.env.MYSTICOS_ZALO_AUTH_PORT ?? "5179";
  if (!/^[0-9]+$/.test(portValue))
    fail("MYSTICOS_ZALO_AUTH_PORT must be a decimal TCP port.");
  const port = Number(portValue);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535)
    fail("MYSTICOS_ZALO_AUTH_PORT must be a valid TCP port.");
  return { port };
}
function loadFounderAuthConfig() {
  const present = founderAuthVariables.filter((name) =>
    Boolean(process.env[name]?.trim()),
  );
  if (present.length === 0) {
    if (process.env.VITE_MYSTICOS_FOUNDER_AUTH_DEV_BRIDGE === "true") {
      fail(
        "VITE_MYSTICOS_FOUNDER_AUTH_DEV_BRIDGE is enabled but Founder Auth configuration is absent.",
      );
    }
    const partialStepUp = [
      "MYSTICOS_FOUNDER_STEP_UP_SIGNING_KEY",
      "MYSTICOS_FOUNDER_STEP_UP_SERVICE_KEY",
      "MYSTICOS_FOUNDER_STEP_UP_NONCE_DB_PATH",
      "MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL",
    ].some((name) => Boolean(process.env[name]?.trim()));
    if (partialStepUp) {
      fail(
        "Founder step-up settings require the complete Founder Auth configuration.",
      );
    }
    log(
      "Founder Auth is not configured; linked Founder session activation remains unavailable.",
    );
    return null;
  }

  const missing = founderAuthVariables.filter(
    (name) => !process.env[name]?.trim(),
  );
  if (missing.length) {
    fail(
      "Founder Auth configuration is partial. Missing variables: " +
        missing.join(", "),
    );
  }

  const portValue = process.env.MYSTICOS_FOUNDER_AUTH_PORT ?? "5176";
  if (!/^[0-9]+$/.test(portValue))
    fail("MYSTICOS_FOUNDER_AUTH_PORT must be a decimal TCP port.");
  const port = Number(portValue);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65535) {
    fail("MYSTICOS_FOUNDER_AUTH_PORT must be a valid TCP port.");
  }

  // The preflight is read-only: it validates the credential, provisioned
  // identity registry, private SQLite files, key separation, and nonce schema.
  run(process.platform === "win32" ? "npm.cmd" : "npm", [
    "run",
    "founder:auth:check",
  ]);
  return { port };
}
function assertPortAvailable(port, label) {
  return new Promise((resolvePromise, reject) => {
    const server = createServer();
    server.once("error", () =>
      reject(
        new Error(
          label +
            " port " +
            port +
            " is already occupied. Refusing to attach to an unknown process.",
        ),
      ),
    );
    server.listen(port, "127.0.0.1", () =>
      server.close((error) => (error ? reject(error) : resolvePromise())),
    );
  });
}
function waitForPort(port, child, label) {
  return new Promise((resolvePromise, reject) => {
    let attempts = 0;
    const check = () => {
      if (stopping || child.exitCode !== null || child.signalCode !== null) {
        reject(new Error(label + " exited before becoming ready."));
        return;
      }
      const socket = createConnection({ host: "127.0.0.1", port });
      socket.setTimeout(300);
      socket.once("connect", () => {
        socket.destroy();
        resolvePromise();
      });
      const retry = () => {
        socket.destroy();
        attempts += 1;
        if (attempts >= 100)
          reject(new Error(label + " did not become ready within 10 seconds."));
        else setTimeout(check, 100);
      };
      socket.once("error", retry);
      socket.once("timeout", retry);
    };
    check();
  });
}
function startNode(args, label) {
  const child = spawn(process.execPath, args, {
    cwd: root,
    env: process.env,
    stdio: "inherit",
    windowsHide: false,
  });
  children.push(child);
  child.once("exit", (code, signal) => {
    if (!stopping) {
      console.error("[mysticos-bootstrap] " + label + " exited unexpectedly.");
      process.exitCode = code ?? (signal ? 1 : 0);
      stopChildren();
    }
  });
  return child;
}
function canConnect(port) {
  return new Promise((resolvePromise) => {
    const socket = createConnection({ host: "127.0.0.1", port });
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolvePromise(true);
    });
    socket.once("error", () => resolvePromise(false));
    socket.once("timeout", () => {
      socket.destroy();
      resolvePromise(false);
    });
  });
}
function waitForTls(port, child, label) {
  return new Promise((resolvePromise, reject) => {
    let attempts = 0;
    const check = () => {
      if (
        stopping ||
        (child && (child.exitCode !== null || child.signalCode !== null))
      ) {
        reject(new Error(label + " exited before HTTPS became ready."));
        return;
      }
      const socket = connectTls({
        host: "127.0.0.1",
        port,
        servername: "localhost",
        rejectUnauthorized: false,
      });
      socket.setTimeout(500);
      socket.once("secureConnect", () => {
        socket.destroy();
        resolvePromise();
      });
      const retry = () => {
        socket.destroy();
        attempts += 1;
        if (attempts >= 300)
          reject(
            new Error(label + " did not become TLS-ready within 30 seconds."),
          );
        else setTimeout(check, 100);
      };
      socket.once("error", retry);
      socket.once("timeout", retry);
    };
    check();
  });
}
function runPowerShell(script) {
  const result = spawnSync(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-ExecutionPolicy",
      "Bypass",
      "-Command",
      script,
    ],
    {
      cwd: root,
      encoding: "utf8",
      windowsHide: true,
    },
  );
  return result.error || result.status !== 0
    ? null
    : (result.stdout ?? "").trim();
}
function getCaddyListenerPid(port) {
  const result = spawnSync("netstat.exe", ["-ano", "-p", "tcp"], {
    encoding: "utf8",
    windowsHide: true,
  });
  if (result.status === 0) {
    for (const line of (result.stdout ?? "").split(/\r?\n/)) {
      const match = line.match(
        /^\s*TCP\s+127\.0\.0\.1:(\d+)\s+\S+\s+LISTENING\s+(\d+)\s*$/i,
      );
      if (match && Number(match[1]) === port) return Number(match[2]);
    }
  }
  const output = runPowerShell(
    "$c = Get-NetTCPConnection -LocalPort " +
      port +
      " -ErrorAction SilentlyContinue | Where-Object { $_.LocalAddress -eq '127.0.0.1' -and $_.OwningProcess -gt 0 } | Select-Object -First 1 -ExpandProperty OwningProcess; if ($c) { $c }",
  );
  const pid = Number(output);
  return output && Number.isSafeInteger(pid) && pid > 0 ? pid : null;
}
function inspectCaddyProcess(pid) {
  if (pid === null) return null;
  const script = [
    '$p = Get-CimInstance Win32_Process -Filter "ProcessId = ' + pid + '"',
    "| Where-Object { $_.Name -ceq 'caddy.exe' -and $_.CommandLine -match '(?i)\\brun\\b' }",
    "| Select-Object -First 1 ProcessId,Name,CommandLine;",
    "if ($p) { $p | ConvertTo-Json -Compress }",
  ].join(" ");
  const output = runPowerShell(script);
  if (!output) return null;
  try {
    return JSON.parse(output);
  } catch {
    return null;
  }
}
async function hasApprovedCaddyRuntimeConfig(ingressPort, vitePort) {
  try {
    const response = await fetch(
      "http://127.0.0.1:2019/config/apps/http/servers",
      { signal: AbortSignal.timeout(1500) },
    );
    if (!response.ok) return false;
    const servers = await response.json();
    for (const server of Object.values(servers ?? {})) {
      if (
        !Array.isArray(server.listen) ||
        !server.listen.includes("127.0.0.1:" + ingressPort)
      )
        continue;
      const inspectRoutes = (routes, inheritedHostMatch = false) => {
        for (const route of routes ?? []) {
          const hostMatch =
            inheritedHostMatch ||
            (route.match ?? []).some((matcher) =>
              (matcher.host ?? []).includes("localhost"),
            );
          for (const handler of route.handle ?? []) {
            if (
              hostMatch &&
              handler.handler === "reverse_proxy" &&
              (handler.upstreams ?? []).some(
                (upstream) => upstream.dial === "127.0.0.1:" + vitePort,
              )
            )
              return true;
            if (
              handler.handler === "subroute" &&
              inspectRoutes(handler.routes, hostMatch)
            )
              return true;
          }
        }
        return false;
      };
      if (inspectRoutes(server.routes)) return true;
    }
  } catch {
    return false;
  }
  return false;
}
function startExternal(executable, args, label) {
  const child = spawn(executable, args, {
    cwd: root,
    env: process.env,
    stdio: "inherit",
    windowsHide: false,
  });
  children.push(child);
  child.once("exit", (code, signal) => {
    if (!stopping) {
      console.error("[mysticos-bootstrap] " + label + " exited unexpectedly.");
      process.exitCode = code ?? (signal ? 1 : 0);
      stopChildren();
    }
  });
  return child;
}
async function startCaddyIngress(vitePort) {
  if (process.platform !== "win32") return;
  const configPath = resolve(root, "data", "auth-local", "caddy", "Caddyfile");
  if (!existsSync(configPath)) {
    log(
      "Local Caddyfile is absent; HTTPS ingress is not enabled in this workspace.",
    );
    return;
  }
  const ingressPort = resolveServicePort("caddy-https-ingress");
  if (ingressPort !== 5173 || vitePort !== 5174) {
    fail(
      "The approved local Caddy profile requires ingress 5173 and Vite upstream 5174.",
    );
  }
  const where = spawnSync("where.exe", ["caddy.exe"], {
    encoding: "utf8",
    windowsHide: true,
  });
  const executable =
    process.env.MYSTICOS_CADDY_EXECUTABLE?.trim() ||
    (where.status === 0 ? where.stdout.split(/\r?\n/).find(Boolean) : null);
  if (!executable)
    fail("Caddyfile exists but caddy.exe could not be resolved from PATH.");
  const validation = spawnSync(
    executable,
    ["validate", "--config", configPath, "--adapter", "caddyfile"],
    {
      cwd: root,
      encoding: "utf8",
      windowsHide: true,
    },
  );
  if (validation.error || validation.status !== 0) {
    fail(
      "Caddy rejected the local ingress configuration: " +
        (validation.stderr || validation.stdout || "validation failed").trim(),
    );
  }
  const pid = getCaddyListenerPid(ingressPort);
  const processInfo = inspectCaddyProcess(pid);
  const connected = await canConnect(ingressPort);
  if (pid !== null || connected || processInfo) {
    const approvedRuntime =
      pid !== null &&
      processInfo !== null &&
      Number(processInfo.ProcessId) === pid &&
      (await hasApprovedCaddyRuntimeConfig(ingressPort, vitePort));
    if (!approvedRuntime) {
      fail(
        "Port 5173 is occupied but its owner and active Caddy route could not be verified; refusing to spawn or attach.",
      );
    }
    log(
      "Reusing the verified Caddy process (PID " +
        processInfo.ProcessId +
        "); active localhost ingress targets 127.0.0.1:" +
        vitePort +
        " and will not be stopped by this bootstrap.",
    );
    await waitForTls(ingressPort, null, "Existing Caddy ingress");
    return;
  }
  const child = startExternal(
    executable,
    ["run", "--config", configPath, "--adapter", "caddyfile"],
    "Caddy HTTPS ingress",
  );
  await waitForTls(ingressPort, child, "Caddy HTTPS ingress");
  log("Caddy HTTPS ingress is ready on 127.0.0.1:" + ingressPort + ".");
}
function stopChildren() {
  if (stopping) return;
  stopping = true;
  for (const child of [...children].reverse()) {
    if (child.exitCode === null && child.signalCode === null) child.kill();
  }
}
process.once("SIGINT", () => {
  stopChildren();
});
process.once("SIGTERM", () => {
  stopChildren();
});

async function main() {
  if (!["start", "check", "preview"].includes(mode))
    fail("Usage: npm run mysticos:bootstrap [-- check|preview]");
  assertRuntime();
  const caddyConfigPath = resolve(
    root,
    "data",
    "auth-local",
    "caddy",
    "Caddyfile",
  );
  const servicePorts = resolveServicePorts({
    mode,
    environment: process.env,
    caddyEnabled: mode === "start" && existsSync(caddyConfigPath),
  });
  const vitePort = servicePorts.vitePort;
  const proof = loadProofConfig(servicePorts);
  const founderAuth = loadFounderAuthConfig();
  const zalo = loadZaloConfig();
  if (zalo && !founderAuth) {
    fail(
      "Zalo Founder authentication requires the complete Founder Auth configuration; refusing to start a Zalo-only login service.",
    );
  }
  if (zalo && !process.env.MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL?.trim()) {
    fail(
      "MYSTICOS_FOUNDER_STEP_UP_ISSUER_URL is required when Zalo Founder authentication is enabled.",
    );
  }
  if (mode === "check") {
    log(
      "Preflight completed. No services were started and no files were changed.",
    );
    return;
  }
  if (founderAuth) {
    await assertPortAvailable(founderAuth.port, "Founder auth server");
    const tsx = resolve(root, "node_modules/tsx/dist/cli.mjs");
    if (!existsSync(tsx))
      fail("tsx runtime is missing at node_modules/tsx/dist/cli.mjs.");
    const auth = startNode(
      [tsx, "tools/founder-auth-server/start.ts"],
      "Founder auth server",
    );
    await waitForPort(founderAuth.port, auth, "Founder auth server");
    process.env.VITE_MYSTICOS_FOUNDER_AUTH_DEV_BRIDGE = "true";
    log(
      "Founder auth server is listening on loopback port " +
        founderAuth.port +
        ".",
    );
  }
  if (zalo) {
    await assertPortAvailable(zalo.port, "Zalo auth server");
    const tsx = resolve(root, "node_modules/tsx/dist/cli.mjs");
    if (!existsSync(tsx))
      fail("tsx runtime is missing at node_modules/tsx/dist/cli.mjs.");
    const auth = startNode(
      [tsx, "tools/zalo-auth-server/start.ts"],
      "Zalo auth server",
    );
    await waitForPort(zalo.port, auth, "Zalo auth server");
    process.env.VITE_MYSTICOS_ZALO_AUTH_DEV_BRIDGE = "true";
    log("Zalo auth server is listening on loopback port " + zalo.port + ".");
  }
  if (proof) {
    process.env.MYSTICOS_REALITY_VERIFIER_PORT = String(proof.verifierPort);
    process.env.MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT = String(proof.bridgePort);
    await assertPortAvailable(proof.verifierPort, "Reality Proof verifier");
    await assertPortAvailable(proof.bridgePort, "Reality Proof Council bridge");
    const tsx = resolve(root, "node_modules/tsx/dist/cli.mjs");
    if (!existsSync(tsx))
      fail("tsx runtime is missing at node_modules/tsx/dist/cli.mjs.");
    const verifier = startNode(
      [tsx, "tools/reality-proof-verifier/start.ts"],
      "Reality Proof verifier",
    );
    await waitForPort(proof.verifierPort, verifier, "Reality Proof verifier");
    log(
      "Reality Proof verifier is listening on loopback port " +
        proof.verifierPort +
        ".",
    );
    const bridge = startNode(
      [tsx, "tools/reality-proof-council-bridge/start.ts"],
      "Reality Proof Council bridge",
    );
    await waitForPort(proof.bridgePort, bridge, "Reality Proof Council bridge");
    log(
      "Reality Proof Council bridge is listening on loopback port " +
        proof.bridgePort +
        ".",
    );
    process.env.VITE_MYSTICOS_REALITY_PROOF_DEV_BRIDGE = "true";
  }
  if (proof && [proof.verifierPort, proof.bridgePort].includes(vitePort))
    fail("Vite and Reality Proof services must use distinct TCP ports.");
  process.env.MYSTICOS_VITE_PORT = String(vitePort);
  await assertPortAvailable(
    vitePort,
    mode === "preview" ? "Vite preview" : "Vite development server",
  );
  const viteWrapper = resolve(root, "tools/excel-encryption-server/dev.mjs");
  if (!existsSync(viteWrapper))
    fail("Existing Excel/Vite development launcher is missing.");
  log("Starting the existing Excel service and Vite launcher.");
  const viteLauncher = startNode(
    [viteWrapper, ...(mode === "preview" ? ["preview"] : [])],
    "Vite/Excel development server",
  );
  await waitForPort(
    vitePort,
    viteLauncher,
    mode === "preview" ? "Vite preview" : "Vite development server",
  );
  if (mode === "start") await startCaddyIngress(vitePort);
}
main().catch((error) => {
  console.error(
    "[mysticos-bootstrap] BLOCKED: " +
      (error instanceof Error ? error.message : String(error)),
  );
  stopChildren();
  process.exitCode = 1;
});

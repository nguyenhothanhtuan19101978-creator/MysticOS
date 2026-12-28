import { reuseVerifiedCaddyIngress } from "./caddy-ingress-runtime.mjs";

export async function readApprovedCaddyRuntimeConfig({
  adminPort = 2019,
  ingressPort,
  vitePort,
  fetchImpl = fetch,
}) {
  try {
    const origin = "http://127.0.0.1:" + adminPort;
    const response = await fetchImpl(
      origin + "/config/apps/http/servers",
      {
        headers: { Origin: origin },
        signal: AbortSignal.timeout(1500),
      },
    );
    if (!response.ok) return false;
    const servers = await response.json();
    return hasApprovedCaddyRoute(servers, ingressPort, vitePort);
  } catch {
    return false;
  }
}

function hasApprovedCaddyRoute(servers, ingressPort, vitePort) {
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
  return false;
}

export async function startCaddyIngress({
  platform,
  root,
  vitePort,
  approvedIngressPort = 5173,
  approvedVitePort = 5174,
  adminPort = 2019,
  resolvePath,
  existsSync,
  resolveServicePort,
  spawnSync,
  environment,
  getListenerPid,
  inspectProcess,
  canConnect,
  waitForTls,
  startExternal,
  fetchImpl = fetch,
  log,
  fail,
}) {
  if (platform !== "win32") return "disabled";

  const configPath = resolvePath(
    root,
    "data",
    "auth-local",
    "caddy",
    "Caddyfile",
  );
  if (!existsSync(configPath)) {
    log(
      "Local Caddyfile is absent; HTTPS ingress is not enabled in this workspace.",
    );
    return "disabled";
  }

  const ingressPort = resolveServicePort("caddy-https-ingress");
  if (
    ingressPort !== approvedIngressPort ||
    vitePort !== approvedVitePort
  ) {
    fail(
      "The approved local Caddy profile requires ingress " +
        approvedIngressPort +
        " and Vite upstream " +
        approvedVitePort +
        ".",
    );
  }

  const where = spawnSync("where.exe", ["caddy.exe"], {
    encoding: "utf8",
    windowsHide: true,
  });
  const executable =
    environment.MYSTICOS_CADDY_EXECUTABLE?.trim() ||
    (where.status === 0 ? where.stdout.split(/\\r?\\n/).find(Boolean) : null);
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

  const reused = await reuseVerifiedCaddyIngress({
    ingressPort,
    vitePort,
    getListenerPid,
    inspectProcess,
    canConnect,
    hasApprovedRuntimeConfig: (port, upstreamPort) =>
      readApprovedCaddyRuntimeConfig({
        adminPort,
        ingressPort: port,
        vitePort: upstreamPort,
        fetchImpl,
      }),
    waitForTls,
    log,
    fail,
  });
  if (reused) return "reused";

  const child = startExternal(
    executable,
    ["run", "--config", configPath, "--adapter", "caddyfile"],
    "Caddy HTTPS ingress",
  );
  await waitForTls(ingressPort, child, "Caddy HTTPS ingress");
  log("Caddy HTTPS ingress is ready on 127.0.0.1:" + ingressPort + ".");
  return "started";
}

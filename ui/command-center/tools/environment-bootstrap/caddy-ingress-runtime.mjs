export function isCaddyProcessMatch(pid, processInfo) {
  return (
    pid !== null &&
    processInfo !== null &&
    Number(processInfo.ProcessId) === pid &&
    processInfo.Name === "caddy.exe" &&
    typeof processInfo.CommandLine === "string" &&
    /\brun\b/i.test(processInfo.CommandLine)
  );
}

export function hasApprovedCaddyRoute(servers, ingressPort, vitePort) {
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

export async function reuseVerifiedCaddyIngress({
  ingressPort,
  vitePort,
  getListenerPid,
  inspectProcess,
  canConnect,
  hasApprovedRuntimeConfig,
  waitForTls,
  log,
  fail,
}) {
  const pid = getListenerPid(ingressPort);
  const processInfo = inspectProcess(pid);
  const connected = await canConnect(ingressPort);
  if (pid === null && !connected && processInfo === null) return false;

  const approvedRuntime =
    isCaddyProcessMatch(pid, processInfo) &&
    (await hasApprovedRuntimeConfig(ingressPort, vitePort));
  if (!approvedRuntime) {
    fail(
      "Port " +
        ingressPort +
        " is occupied but its owner and active Caddy route could not be verified; refusing to spawn or attach.",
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
  return true;
}

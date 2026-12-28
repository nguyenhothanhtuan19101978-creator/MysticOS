// Shared, non-secret service metadata for the MysticOS development launcher.
export const MYSTICOS_SERVICES = Object.freeze([
  {
    id: "founder-auth",
    entrypoint: "tools/founder-auth-server/start.ts",
    enabledWhen: "complete Founder Auth environment",
    dependsOn: [],
    portEnv: "MYSTICOS_FOUNDER_AUTH_PORT",
    defaultPort: 5176,
    host: "127.0.0.1",
    readiness: "tcp",
    managedBy: "bootstrap",
  },
  {
    id: "zalo-auth",
    entrypoint: "tools/zalo-auth-server/start.ts",
    enabledWhen: "complete Zalo Auth environment and Founder Auth",
    dependsOn: ["founder-auth"],
    portEnv: "MYSTICOS_ZALO_AUTH_PORT",
    defaultPort: 5179,
    host: "127.0.0.1",
    readiness: "tcp",
    managedBy: "bootstrap",
  },
  {
    id: "reality-proof-verifier",
    entrypoint: "tools/reality-proof-verifier/start.ts",
    enabledWhen: "complete Reality Proof environment",
    dependsOn: [],
    portEnv: "MYSTICOS_REALITY_VERIFIER_PORT",
    defaultPort: 5174,
    host: "127.0.0.1",
    readiness: "tcp",
    managedBy: "bootstrap",
  },
  {
    id: "reality-proof-council-bridge",
    entrypoint: "tools/reality-proof-council-bridge/start.ts",
    enabledWhen: "complete Reality Proof environment",
    dependsOn: ["reality-proof-verifier"],
    portEnv: "MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT",
    defaultPort: 5175,
    host: "127.0.0.1",
    readiness: "tcp",
    managedBy: "bootstrap",
  },
  {
    id: "excel-encryption",
    entrypoint: "tools/excel-encryption-server/start.mjs",
    enabledWhen: "development or preview launcher",
    dependsOn: [],
    portEnv: "MYSTICOS_EXCEL_ENCRYPTION_PORT",
    defaultPort: null,
    host: "127.0.0.1",
    readiness: "tcp",
    managedBy: "excel-vite-launcher",
  },
  {
    id: "vite",
    entrypoint: "node_modules/vite/bin/vite.js",
    enabledWhen: "development or preview launcher",
    dependsOn: ["excel-encryption"],
    portEnv: "MYSTICOS_VITE_PORT",
    defaultPort: 5173,
    host: "127.0.0.1",
    readiness: "tcp",
    managedBy: "excel-vite-launcher",
  },
  {
    id: "caddy-https-ingress",
    entrypoint: "caddy.exe",
    enabledWhen: "local Caddyfile exists and mode is start",
    dependsOn: ["vite"],
    portEnv: "MYSTICOS_CADDY_PORT",
    defaultPort: 5173,
    host: "127.0.0.1",
    readiness: "https",
    managedBy: "bootstrap",
  },
]);

export function resolveServicePort(serviceId, environment = process.env) {
  const service = MYSTICOS_SERVICES.find(({ id }) => id === serviceId);
  if (!service) throw new Error("Unknown MysticOS service: " + serviceId);
  const raw = environment[service.portEnv];
  if (
    (raw === undefined || raw === "") &&
    service.defaultPort === null
  ) {
    return null;
  }
  if (raw === undefined || raw === "") return service.defaultPort;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(service.portEnv + " must be a valid TCP port.");
  }
  return port;
}

export function resolveServicePorts({
  mode = "start",
  environment = process.env,
  caddyEnabled = false,
} = {}) {
  const vitePort = resolveServicePort("vite", {
    ...environment,
    MYSTICOS_VITE_PORT:
      environment.MYSTICOS_VITE_PORT ??
      (mode === "preview" ? "4173" : caddyEnabled ? "5174" : "5173"),
  });
  const configuredVerifierPort = environment.MYSTICOS_REALITY_VERIFIER_PORT;
  let verifierPort = resolveServicePort("reality-proof-verifier", environment);
  const bridgePort = resolveServicePort(
    "reality-proof-council-bridge",
    environment,
  );
  if (verifierPort === vitePort) {
    if (
      configuredVerifierPort !== undefined &&
      configuredVerifierPort !== ""
    ) {
      throw new Error(
        "MYSTICOS_REALITY_VERIFIER_PORT conflicts with the Vite port.",
      );
    }
    verifierPort = 5180;
  }
  if (
    [vitePort, verifierPort, bridgePort].some(
      (port, index, ports) => ports.indexOf(port) !== index,
    )
  ) {
    throw new Error(
      "Vite and Reality Proof services must use distinct TCP ports.",
    );
  }
  return Object.freeze({
    vitePort,
    verifierPort,
    bridgePort,
    caddyPort: resolveServicePort("caddy-https-ingress", environment),
  });
}

const LOOPBACK_BIND_HOSTS = new Set(["127.0.0.1", "::1", "localhost"]);

/**
 * The verifier currently speaks plain HTTP. Bind only to loopback so a
 * configuration typo cannot expose the bearer-token endpoint over the LAN.
 * A remote deployment must put a TLS-terminating authenticated proxy in front
 * of this loopback listener or add a dedicated HTTPS server implementation.
 */
export function assertLoopbackVerifierHost(host: string): void {
  if (!LOOPBACK_BIND_HOSTS.has(host.trim().toLowerCase())) {
    throw new Error(
      "Reality Proof verifier must bind to loopback until a TLS-protected remote deployment is configured",
    );
  }
}

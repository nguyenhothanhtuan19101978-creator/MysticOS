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

/**
 * Validate the target against the explicit hostname allowlist before
 * initializing persistent resources such as the nonce database.
 */
export function assertRealityProofTargetHost(
  targetUrl: string,
  allowedTargetHosts: string[],
): void {
  let target: URL;
  try {
    target = new URL(targetUrl);
  } catch {
    throw new Error("MYSTICOS_REALITY_TARGET_URL must be a valid absolute URL");
  }

  if (
    (target.protocol !== "http:" && target.protocol !== "https:") ||
    target.username !== "" ||
    target.password !== "" ||
    target.hash !== "" ||
    !target.hostname
  ) {
    throw new Error(
      "MYSTICOS_REALITY_TARGET_URL must use HTTP(S) without credentials or a fragment",
    );
  }

  const allowedHosts = new Set(
    allowedTargetHosts.map((host) => host.trim().toLowerCase()).filter(Boolean),
  );
  if (!allowedHosts.has(target.hostname.toLowerCase())) {
    throw new Error(
      "MYSTICOS_REALITY_TARGET_URL hostname must be included in MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS",
    );
  }
}

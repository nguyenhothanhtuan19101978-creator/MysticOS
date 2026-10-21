import { mkdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve, join } from "node:path";
import { LiveBrowserRealityProofArtifactProducer } from "../../src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactProducer.js";
import { Sha256BrowserRealityProofTargetFingerprint } from "../../src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";
import { DefaultBrowserRealityProofVerificationGate } from "../../src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.js";

function isLoopback(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, "");
  return host === "localhost" || host === "127.0.0.1" || host === "::1";
}

function parseLocalTarget(input: string): URL {
  let target: URL;
  try {
    target = new URL(input);
  } catch {
    throw new Error("Target must be a valid local URL, for example http://127.0.0.1:5173/");
  }

  if (
    target.protocol !== "http:" ||
    !isLoopback(target.hostname) ||
    target.username ||
    target.password ||
    target.search ||
    target.hash
  ) {
    throw new Error(
      "Local baseline capture accepts only loopback HTTP URLs without credentials, query, or fragment.",
    );
  }

  return target;
}

async function main(): Promise<void> {
  const target = parseLocalTarget(
    process.argv[2] ??
      process.env.MYSTICOS_REALITY_TARGET_URL ??
      "http://127.0.0.1:5173/",
  );

  const targetHost = target.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  const configuredHosts = (
    process.env.MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS ?? targetHost
  )
    .split(",")
    .map((host) => host.trim().toLowerCase().replace(/^\[|\]$/g, ""))
    .filter(Boolean);

  if (!configuredHosts.includes(targetHost)) {
    throw new Error(
      "MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS must explicitly include the local target hostname.",
    );
  }

  const localAppData =
    process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local");
  const outputPath = resolve(
    process.argv[3] ??
      join(localAppData, "MysticOS", "reality-proof", "local-baseline.json"),
  );

  const producer = new LiveBrowserRealityProofArtifactProducer({
    targetUrl: target.href,
    allowedTargetHosts: configuredHosts,
    headless: true,
  });

  const artifact = await producer.produce();
  const fingerprint =
    new Sha256BrowserRealityProofTargetFingerprint().fingerprint(artifact)
      .fingerprint;
  const structuralCheck = new DefaultBrowserRealityProofVerificationGate().verify({
    artifact,
    expectedFingerprint: fingerprint,
    expectedTargetUrl: target.href,
  });

  if (!structuralCheck.verified) {
    throw new Error(
      "The local capture did not pass Reality Proof structural checks: " +
        structuralCheck.reasons.join(", "),
    );
  }

  mkdirSync(dirname(outputPath), { recursive: true });

  // Refuse to overwrite a previously reviewed baseline accidentally.
  writeFileSync(outputPath, JSON.stringify(artifact, null, 2) + "\n", {
    encoding: "utf8",
    flag: "wx",
    mode: 0o600,
  });

  console.info("Local Reality Proof baseline candidate captured.", {
    outputPath,
    targetUrl: artifact.url,
    title: artifact.title,
    viewport: artifact.viewport,
    counts: artifact.content.counts,
    signals: artifact.signals,
    proof: artifact.proof,
  });
  console.warn(
    "This is a baseline candidate, not an approved trust anchor. Open the target in your browser and inspect this JSON before calculating or provisioning its fingerprint. The JSON does not contain screenshot bytes.",
  );
}

main().catch((error: unknown) => {
  console.error(
    "Local Reality Proof baseline capture failed:",
    error instanceof Error ? error.message : "Unknown error",
  );
  process.exitCode = 1;
});

import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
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

  const screenshotPath = resolve(
    process.argv[4] ??
      (outputPath.toLowerCase().endsWith(".json")
        ? outputPath.slice(0, -".json".length)
        : outputPath) + ".png",
  );

  if (outputPath === screenshotPath) {
    throw new Error("Baseline JSON and screenshot output paths must be different.");
  }
  if (existsSync(outputPath)) {
    throw new Error("Refusing to overwrite existing baseline candidate: " + outputPath);
  }
  if (existsSync(screenshotPath)) {
    throw new Error("Refusing to overwrite existing screenshot: " + screenshotPath);
  }

  const headlessSetting = (
    process.env.MYSTICOS_REALITY_PROOF_HEADLESS ?? "true"
  ).trim().toLowerCase();
  const headless = headlessSetting !== "false";
  console.info("Local baseline browser mode.", { headless });

  let screenshotDataUrl: string | null = null;
  const producer = new LiveBrowserRealityProofArtifactProducer({
    targetUrl: target.href,
    allowedTargetHosts: configuredHosts,
    headless,
    onScreenshotCaptured: (screenshot) => {
      screenshotDataUrl = screenshot.imageData;
    },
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

  const pngMatch = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(
    screenshotDataUrl ?? "",
  );
  if (!pngMatch) {
    throw new Error("The Playwright capture did not provide a valid PNG data URL.");
  }
  const screenshotBytes = Buffer.from(pngMatch[1], "base64");
  if (
    screenshotBytes.length < 8 ||
    !screenshotBytes.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    )
  ) {
    throw new Error("The Playwright screenshot did not have a valid PNG signature.");
  }

  mkdirSync(dirname(outputPath), { recursive: true });
  mkdirSync(dirname(screenshotPath), { recursive: true });

  let baselineWritten = false;
  let screenshotWritten = false;
  try {
    writeFileSync(outputPath, JSON.stringify(artifact, null, 2) + "\n", {
      encoding: "utf8",
      flag: "wx",
      mode: 0o600,
    });
    baselineWritten = true;

    writeFileSync(screenshotPath, screenshotBytes, {
      flag: "wx",
      mode: 0o600,
    });
    screenshotWritten = true;
  } catch (error) {
    if (baselineWritten) rmSync(outputPath, { force: true });
    if (screenshotWritten) rmSync(screenshotPath, { force: true });
    throw error;
  }

  console.info("Local Reality Proof baseline candidate captured.", {
    outputPath,
    screenshotPath,
    targetUrl: artifact.url,
    title: artifact.title,
    viewport: artifact.viewport,
    counts: artifact.content.counts,
    signals: artifact.signals,
    proof: artifact.proof,
  });
  console.warn(
    "This is a baseline candidate, not an approved trust anchor. Inspect the JSON and the paired PNG screenshot before calculating or provisioning its fingerprint.",
  );
}

main().catch((error: unknown) => {
  console.error(
    "Local Reality Proof baseline capture failed:",
    error instanceof Error ? error.message : "Unknown error",
  );
  process.exitCode = 1;
});

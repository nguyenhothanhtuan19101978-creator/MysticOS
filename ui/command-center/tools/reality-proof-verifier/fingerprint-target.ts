import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { BrowserRealityProofArtifact } from "../../src/core/bicanh/evidence/artifact/BrowserRealityProofArtifactContract.js";
import { Sha256BrowserRealityProofTargetFingerprint } from "../../src/core/bicanh/evidence/fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";
import { DefaultBrowserRealityProofVerificationGate } from "../../src/core/bicanh/evidence/verification/BrowserRealityProofVerificationGate.js";

function fail(message: string): never {
  console.error(message);
  process.exitCode = 1;
  throw new Error(message);
}

const baselinePath = process.argv[2];
const expectedTargetUrl =
  process.argv[3] ?? process.env.MYSTICOS_REALITY_TARGET_URL;

if (!baselinePath) {
  fail(
    "Usage: npm run reality-proof:fingerprint-target -- <reviewed-baseline.json> [expected-target-url]",
  );
}
if (!expectedTargetUrl?.trim()) {
  fail(
    "Provide the approved target URL as argument 2 or set MYSTICOS_REALITY_TARGET_URL.",
  );
}
try {
  const target = new URL(expectedTargetUrl);
  if (
    !["http:", "https:"].includes(target.protocol) ||
    target.username.length > 0 ||
    target.password.length > 0
  ) {
    fail(
      "Expected target URL must be HTTP(S) and must not contain credentials.",
    );
  }
} catch {
  fail("Expected target URL must be a valid HTTP(S) URL.");
}

try {
  const parsed: unknown = JSON.parse(
    readFileSync(resolve(baselinePath), "utf8"),
  );
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed) ||
    typeof (parsed as { url?: unknown }).url !== "string"
  ) {
    fail("Baseline JSON must contain a Reality Proof artifact with a URL.");
  }

  const artifact = parsed as BrowserRealityProofArtifact;
  const authority = new Sha256BrowserRealityProofTargetFingerprint();
  const fingerprint = authority.fingerprint(artifact).fingerprint;
  const result = new DefaultBrowserRealityProofVerificationGate().verify({
    artifact,
    expectedFingerprint: fingerprint,
    expectedTargetUrl,
  });

  if (!result.verified) {
    fail(
      "Baseline artifact did not pass structural, proof-flag, or target checks; no fingerprint emitted.",
    );
  }

  console.log(`MYSTICOS_REALITY_EXPECTED_FINGERPRINT=${fingerprint}`);
  console.log(
    "Normalization: MYSTICOS_REALITY_TARGET_FINGERPRINT_V1 (omits only proofId and capturedAt; signs each full capture separately).",
  );
  console.warn(
    "Provision only from an independently reviewed, approved baseline artifact. Never generate this value from the live artifact during verification.",
  );
} catch (error) {
  if (process.exitCode !== 1) {
    console.error(
      error instanceof Error ? error.message : "Baseline fingerprint failed.",
    );
    process.exitCode = 1;
  }
}

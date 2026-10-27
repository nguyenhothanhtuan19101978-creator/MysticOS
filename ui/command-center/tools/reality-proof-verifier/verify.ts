import { HttpRealityProofAttestationExchange } from "../../src/core/bicanh/evidence/verification/HttpRealityProofAttestationExchange.js";
import { LiveCouncilBicanhRealityProofVerificationProvider } from "../../src/core/bicanh/evidence/verification/LiveCouncilBicanhRealityProofVerificationProvider.js";

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

async function main(): Promise<void> {
  const targetUrl = required("MYSTICOS_REALITY_TARGET_URL");
  const expectedFingerprint = required(
    "MYSTICOS_REALITY_EXPECTED_FINGERPRINT",
  ).toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(expectedFingerprint)) {
    throw new Error(
      "MYSTICOS_REALITY_EXPECTED_FINGERPRINT must be a 64-character SHA-256 hex digest",
    );
  }
  const publicKey = required("MYSTICOS_REALITY_PUBLIC_KEY_PEM").replace(
    /\\n/g,
    "\n",
  );
  const accessToken = required("MYSTICOS_REALITY_ACCESS_TOKEN");
  const exchange = new HttpRealityProofAttestationExchange({
    baseUrl: process.env.MYSTICOS_REALITY_VERIFIER_URL,
    accessToken,
  });

  const provider = new LiveCouncilBicanhRealityProofVerificationProvider({
    targetUrl,
    expectedFingerprint,
    attestationPublicKey: publicKey,
    attestationExchange: exchange,
  });

  const result = await provider.verify(targetUrl);
  if (
    !result ||
    result.verified !== true ||
    result.integrityValid !== true ||
    result.proofValid !== true ||
    result.targetUrlValid !== true ||
    !result.reasons.includes("REALITY_PROOF_ATTESTATION_SIGNATURE_VALID") ||
    result.fingerprint !== expectedFingerprint ||
    result.expectedFingerprint !== expectedFingerprint
  ) {
    throw new Error("Reality Proof verifier smoke-test was rejected");
  }

  console.info("Reality Proof verifier smoke-test accepted", {
    fingerprint: result.fingerprint,
    verifiedAt: result.verifiedAt,
    reasons: result.reasons,
  });
}

main().catch((error: unknown) => {
  console.error(
    "Reality Proof verifier smoke-test failed",
    error instanceof Error ? error.message : "Unknown verification error",
  );
  process.exitCode = 1;
});

import type {
  BrowserRealityProofVerificationGate,
  BrowserRealityProofVerificationInput,
  BrowserRealityProofVerificationResult,
} from "./BrowserRealityProofVerificationContract.js";

import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";

import { Sha256BrowserRealityProofTargetFingerprint } from "../fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function parseHttpUrl(value: unknown): URL | null {
  if (typeof value !== "string" || value.trim().length === 0) {
    return null;
  }

  try {
    const parsed = new URL(value);

    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.hostname.length === 0
    ) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

function isExpectedTargetUrl(
  artifactUrl: unknown,
  expectedTargetUrl: string,
): boolean {
  const actual = parseHttpUrl(artifactUrl);
  const expected = parseHttpUrl(expectedTargetUrl);

  if (actual === null || expected === null) {
    return false;
  }

  return actual.href === expected.href;
}

function isProofArtifact(value: unknown): value is BrowserRealityProofArtifact {
  if (
    !isRecord(value) ||
    !isRecord(value.content) ||
    !isRecord(value.content.counts) ||
    !isRecord(value.viewport) ||
    !isRecord(value.proof)
  ) {
    return false;
  }

  // The guards above establish these nested object shapes. Keep explicit
  // record types so strict TypeScript does not widen nested properties to unknown.
  const content = value.content as Record<string, unknown>;
  const counts = content.counts as Record<string, unknown>;
  const viewport = value.viewport as Record<string, unknown>;
  const proof = value.proof as Record<string, unknown>;

  const parsedUrl = parseHttpUrl(value.url);

  const validTimestamp =
    typeof value.capturedAt === "string" &&
    Number.isFinite(Date.parse(value.capturedAt));

  const positiveViewport =
    typeof viewport.width === "number" &&
    Number.isFinite(viewport.width) &&
    viewport.width > 0 &&
    typeof viewport.height === "number" &&
    Number.isFinite(viewport.height) &&
    viewport.height > 0;

  const proofFlags = [
    proof.screenshotPresent,
    proof.pngSignatureValid,
    proof.viewportValid,
    proof.browserRealityReachable,
    proof.evidenceAccepted,
  ];

  return (
    value.kind === "BROWSER_REALITY_PROOF_ARTIFACT" &&
    value.version === "1.0" &&
    value.valid === true &&
    value.source === "REAL_BROWSER_SCREENSHOT" &&
    parsedUrl !== null &&
    value.realityState === "OBSERVED" &&
    value.confidence === "HIGH" &&
    typeof value.proofId === "string" &&
    value.proofId.trim().length > 0 &&
    typeof value.title === "string" &&
    validTimestamp &&
    typeof content.visibleText === "string" &&
    Array.isArray(content.headings) &&
    content.headings.every((heading) => typeof heading === "string") &&
    isNonNegativeInteger(counts["headings"]) &&
    isNonNegativeInteger(counts["interactive"]) &&
    isNonNegativeInteger(counts["totalElements"]) &&
    positiveViewport &&
    Array.isArray(value.signals) &&
    value.signals.every((signal) => typeof signal === "string") &&
    proofFlags.every((flag) => flag === true)
  );
}

export class DefaultBrowserRealityProofVerificationGate implements BrowserRealityProofVerificationGate {
  private readonly fingerprintAuthority =
    new Sha256BrowserRealityProofTargetFingerprint();

  verify(
    input: BrowserRealityProofVerificationInput,
  ): BrowserRealityProofVerificationResult {
    const proofValid = isProofArtifact(input.artifact);

    const artifactUrl = isRecord(input.artifact)
      ? input.artifact.url
      : undefined;

    const targetUrlValid = isExpectedTargetUrl(
      artifactUrl,
      input.expectedTargetUrl,
    );

    let fingerprint = "INVALID_ARTIFACT";
    let integrityValid = false;

    // Fingerprint integrity and proof validity are independent checks.
    if (isRecord(input.artifact)) {
      try {
        const actualFingerprint = this.fingerprintAuthority.fingerprintPayload(
          input.artifact,
        );

        fingerprint = actualFingerprint.fingerprint;

        integrityValid =
          typeof input.expectedFingerprint === "string" &&
          input.expectedFingerprint.length > 0 &&
          fingerprint === input.expectedFingerprint;
      } catch {
        // Fail closed if fingerprinting fails.
        fingerprint = "INVALID_ARTIFACT";
        integrityValid = false;
      }
    }

    const verified = integrityValid && proofValid && targetUrlValid;

    const reasons: string[] = [
      integrityValid ? "INTEGRITY_VALID" : "INTEGRITY_INVALID",
      proofValid ? "PROOF_VALID" : "PROOF_INVALID",
      targetUrlValid ? "TARGET_URL_VALID" : "TARGET_URL_INVALID",
      verified ? "REALITY_PROOF_VERIFIED" : "REALITY_PROOF_REJECTED",
    ];

    return {
      kind: "BROWSER_REALITY_PROOF_VERIFICATION",
      verified,
      integrityValid,
      proofValid,
      targetUrlValid,
      fingerprint,
      expectedFingerprint: input.expectedFingerprint,
      reasons,
    };
  }
}

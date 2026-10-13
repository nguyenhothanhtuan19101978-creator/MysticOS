import { createHash } from "node:crypto";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type {
  BrowserRealityProofFingerprint,
  BrowserRealityProofFingerprintAuthority,
} from "./BrowserRealityProofFingerprintContract.js";

const NORMALIZATION_VERSION = "MYSTICOS_REALITY_TARGET_FINGERPRINT_V1";

/** Canonical JSON encoding used only for the stable target baseline. */
function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }

  if (Array.isArray(value)) {
    return `[${value.map((entry) => canonicalJson(entry)).join(",")}]`;
  }

  const record = value as Record<string, unknown>;
  return `{${Object.keys(record)
    .filter((key) => record[key] !== undefined)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`)
    .join(",")}}`;
}

/**
 * Stable target-baseline fingerprint. The full per-capture artifact digest is
 * independently protected by the Reality Proof attestation signature.
 *
 * Volatile capture identifiers/timestamps are deliberately omitted. Content,
 * viewport, signals, and proof outcomes remain covered by this baseline.
 */
export class Sha256BrowserRealityProofTargetFingerprint implements BrowserRealityProofFingerprintAuthority {
  fingerprint(
    artifact: BrowserRealityProofArtifact,
  ): BrowserRealityProofFingerprint {
    return this.fingerprintPayload(
      artifact as unknown as Record<string, unknown>,
    );
  }

  fingerprintPayload(
    artifact: Readonly<Record<string, unknown>>,
  ): BrowserRealityProofFingerprint {
    const rawUrl = artifact.url;
    let targetUrl = rawUrl;
    if (typeof rawUrl === "string") {
      try {
        targetUrl = new URL(rawUrl).href;
      } catch {
        // Invalid URLs are still fingerprinted deterministically; the separate
        // verification gate rejects them as invalid targets.
      }
    }

    const baseline = {
      normalization: NORMALIZATION_VERSION,
      kind: artifact.kind,
      version: artifact.version,
      source: artifact.source,
      url: targetUrl,
      title: artifact.title,
      valid: artifact.valid,
      content: artifact.content,
      viewport: artifact.viewport,
      realityState: artifact.realityState,
      confidence: artifact.confidence,
      signals: artifact.signals,
      proof: artifact.proof,
    };

    const fingerprint = createHash("sha256")
      .update(canonicalJson(baseline), "utf8")
      .digest("hex");

    return {
      algorithm: "SHA-256",
      fingerprint,
    };
  }
}

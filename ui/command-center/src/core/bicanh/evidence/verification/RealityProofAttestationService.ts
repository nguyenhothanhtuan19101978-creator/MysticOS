import { randomBytes } from "node:crypto";
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type { RealBrowserScreenshot } from "../screenshot/PlaywrightBrowserScreenshotProvider.js";
import type { EvidenceRuntimeSnapshot } from "../runtime/EvidenceRuntimeContract.js";
import {
  signRealityProofAttestation,
  type SignedRealityProofAttestation,
} from "./RealityProofAttestation.js";

export interface RealityProofNonceStore {
  /** Persist a fresh challenge with its expiry; collision must fail closed. */
  issue(nonce: string, expiresAt: number): Promise<void>;
  /**
   * Atomically consume a previously issued, unexpired nonce.
   * Must return false for unknown, expired, or already consumed nonces.
   * Production implementations must use durable shared storage and an atomic
   * compare-and-set/transaction, not process-local memory.
   */
  consume(nonce: string, nowMs: number): Promise<boolean>;
  /** Remove expired challenge records when the backing store supports it. */
  pruneExpired?(nowMs: number): Promise<number>;
}

export interface RealityProofArtifactProducer {
  produceCapture(): Promise<{
    readonly artifact: BrowserRealityProofArtifact;
    readonly screenshot: RealBrowserScreenshot;
    readonly runtimeObservation: EvidenceRuntimeSnapshot;
  }>;
}

export interface RealityProofAttestationServiceOptions {
  readonly targetUrl: string;
  /** Exact lowercase hostnames approved by deployment policy. */
  readonly allowedTargetHosts: readonly string[];
  readonly privateKey: string;
  readonly verifierVersion: string;
  readonly nonceStore: RealityProofNonceStore;
  readonly producer: RealityProofArtifactProducer;
  readonly challengeTtlMs?: number;
  readonly now?: () => number;
}

export interface RealityProofChallenge {
  readonly kind: "MYSTICOS_REALITY_PROOF_CHALLENGE";
  readonly version: 1;
  readonly nonce: string;
  readonly targetUrl: string;
  readonly expiresAt: string;
}

export interface RealityProofAttestedResult {
  readonly artifact: BrowserRealityProofArtifact;
  readonly screenshot: RealBrowserScreenshot;
  readonly runtimeObservation: EvidenceRuntimeSnapshot;
  readonly attestation: SignedRealityProofAttestation;
}

export class RealityProofAttestationService {
  private readonly options: RealityProofAttestationServiceOptions;

  constructor(options: RealityProofAttestationServiceOptions) {
    if (!options.targetUrl.trim() || !options.verifierVersion.trim()) {
      throw new Error(
        "Reality Proof target URL and verifier version are required",
      );
    }
    let target: URL;
    try {
      target = new URL(options.targetUrl);
    } catch {
      throw new Error(
        "Reality Proof target URL must be a valid HTTP(S) URL without credentials",
      );
    }
    if (
      !["http:", "https:"].includes(target.protocol) ||
      target.username.length > 0 ||
      target.password.length > 0
    ) {
      throw new Error(
        "Reality Proof target URL must be an HTTP(S) URL without credentials",
      );
    }
    const allowedHosts = options.allowedTargetHosts.map((host) =>
      host.trim().toLowerCase(),
    );
    if (
      allowedHosts.length === 0 ||
      allowedHosts.some(
        (host) => !host || host.includes("/") || host.includes(":"),
      )
    ) {
      throw new Error(
        "Reality Proof target host allowlist is required and must contain hostnames only",
      );
    }
    if (!allowedHosts.includes(target.hostname.toLowerCase())) {
      throw new Error("Reality Proof target host is not allowlisted");
    }
    const challengeTtlMs = options.challengeTtlMs ?? 30_000;
    if (
      !Number.isSafeInteger(challengeTtlMs) ||
      challengeTtlMs < 1_000 ||
      challengeTtlMs > 300_000
    ) {
      throw new Error(
        "Reality Proof challenge TTL must be between 1000 and 300000 ms",
      );
    }
    this.options = {
      ...options,
      targetUrl: target.href,
      allowedTargetHosts: allowedHosts,
      challengeTtlMs,
    };
  }

  async issueChallenge(): Promise<RealityProofChallenge> {
    const now = this.now();
    await this.options.nonceStore.pruneExpired?.(now);
    const nonce = randomBytes(32).toString("base64url");
    const expiresAt = now + (this.options.challengeTtlMs ?? 30_000);
    await this.options.nonceStore.issue(nonce, expiresAt);
    return {
      kind: "MYSTICOS_REALITY_PROOF_CHALLENGE",
      version: 1,
      nonce,
      targetUrl: this.options.targetUrl,
      expiresAt: new Date(expiresAt).toISOString(),
    };
  }

  async captureAndAttest(nonce: string): Promise<RealityProofAttestedResult> {
    if (!nonce || nonce.length > 256) {
      throw new Error("Reality Proof challenge nonce is malformed");
    }

    // Consume before capture so a failing/slow capture cannot make the same
    // challenge replayable. A new challenge is required for every retry.
    if (!(await this.options.nonceStore.consume(nonce, this.now()))) {
      throw new Error(
        "Reality Proof challenge is unknown, expired, or already consumed",
      );
    }

    const capture = await this.options.producer.produceCapture();
    const { artifact, screenshot, runtimeObservation } = capture;
    if (artifact.url !== this.options.targetUrl) {
      throw new Error(
        "Reality Proof artifact target does not match configured target",
      );
    }
    if (
      screenshot.mimeType !== "image/png" ||
      screenshot.url !== artifact.url ||
      screenshot.title !== artifact.title ||
      screenshot.capturedAt !== artifact.capturedAt ||
      screenshot.viewport.width !== artifact.viewport.width ||
      screenshot.viewport.height !== artifact.viewport.height
    ) {
      throw new Error(
        "Reality Proof screenshot metadata does not match its artifact",
      );
    }

    const attestation = signRealityProofAttestation(artifact, {
      nonce,
      targetUrl: this.options.targetUrl,
      screenshotImageData: screenshot.imageData,
      runtimeObservation,
      capturedAt: artifact.capturedAt,
      verifierVersion: this.options.verifierVersion,
      privateKey: this.options.privateKey,
    });

    return { artifact, screenshot, runtimeObservation, attestation };
  }

  private now(): number {
    return this.options.now?.() ?? Date.now();
  }
}

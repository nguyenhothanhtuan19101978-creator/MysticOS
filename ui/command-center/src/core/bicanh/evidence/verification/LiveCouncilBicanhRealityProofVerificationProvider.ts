import { Sha256BrowserRealityProofTargetFingerprint } from "../fingerprint/Sha256BrowserRealityProofTargetFingerprint.js";
import type { BrowserRealityProofFingerprintAuthority } from "../fingerprint/BrowserRealityProofFingerprintContract.js";

import type { CouncilBicanhRealityProofVerificationProvider } from "./CouncilBicanhRealityProofVerificationProvider.js";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";
import { verifyRealityProofAttestationCapability } from "./RealityProofAttestation.js";
import { DefaultRealityProofVerificationLifecycle } from "./RealityProofVerificationLifecycle.js";
import type { RealityProofVerificationLifecycle } from "./RealityProofVerificationLifecycleContract.js";

import { EnvironmentRealityProofExpectedFingerprintResolver } from "./RealityProofExpectedFingerprintResolver.js";
import type { RealityProofExpectedFingerprintResolver } from "./RealityProofExpectedFingerprintResolver.js";
import type {
  RealityProofChallenge,
  RealityProofAttestedResult,
} from "./RealityProofAttestationService.js";

/** Trusted server-side exchange; never expose its bearer token or private key to browser code. */
export interface RealityProofAttestationExchange {
  issueChallenge(): Promise<RealityProofChallenge>;
  captureAndAttest(nonce: string): Promise<RealityProofAttestedResult>;
}

const ATTESTATION_VERIFIED_REASON = "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID";

export interface LiveCouncilBicanhRealityProofVerificationProviderOptions {
  readonly targetUrl?: string;
  readonly expectedFingerprint?: string;
  readonly expectedFingerprintResolver?: RealityProofExpectedFingerprintResolver;
  readonly attestationExchange?: RealityProofAttestationExchange;
  readonly attestationPublicKey?: string;
  readonly attestationMaxAgeMs?: number;
  readonly now?: () => number;
  readonly fingerprintAuthority?: BrowserRealityProofFingerprintAuthority;
  readonly verificationLifecycle?: RealityProofVerificationLifecycle;
}

export class LiveCouncilBicanhRealityProofVerificationProvider implements CouncilBicanhRealityProofVerificationProvider {
  private readonly attestationExchange?: RealityProofAttestationExchange;
  private readonly attestationPublicKey: string | null;
  private readonly attestationMaxAgeMs: number;
  private readonly now?: () => number;
  private readonly fingerprintAuthority: BrowserRealityProofFingerprintAuthority;
  private readonly verificationLifecycle: RealityProofVerificationLifecycle;
  private readonly expectedFingerprint: string | null;
  private readonly targetUrl: string;

  constructor(
    options: LiveCouncilBicanhRealityProofVerificationProviderOptions,
  ) {
    const configuredTargetUrl =
      options.targetUrl ??
      process.env.MYSTICOS_REALITY_TARGET_URL ??
      "http://127.0.0.1:5173/";

    let configuredTarget: URL;
    try {
      configuredTarget = new URL(configuredTargetUrl);
    } catch {
      throw new Error("Reality Proof configured target URL is invalid");
    }

    if (
      !["http:", "https:"].includes(configuredTarget.protocol) ||
      configuredTarget.username.length > 0 ||
      configuredTarget.password.length > 0
    ) {
      throw new Error(
        "Reality Proof configured target must be HTTP(S) without credentials",
      );
    }

    this.targetUrl = configuredTarget.href;

    this.attestationExchange = options.attestationExchange;
    this.attestationPublicKey = options.attestationPublicKey?.trim() || null;
    this.attestationMaxAgeMs = options.attestationMaxAgeMs ?? 60_000;
    this.now = options.now;

    if (
      !Number.isFinite(this.attestationMaxAgeMs) ||
      this.attestationMaxAgeMs < 0 ||
      this.attestationMaxAgeMs > 300_000
    ) {
      throw new Error(
        "Reality Proof attestation maximum age must be between 0 and 300000 ms",
      );
    }

    this.fingerprintAuthority =
      options.fingerprintAuthority ??
      new Sha256BrowserRealityProofTargetFingerprint();

    this.verificationLifecycle =
      options.verificationLifecycle ??
      new DefaultRealityProofVerificationLifecycle();

    const expectedFingerprintResolver =
      options.expectedFingerprintResolver ??
      new EnvironmentRealityProofExpectedFingerprintResolver();

    const configuredFingerprint = (
      options.expectedFingerprint ?? expectedFingerprintResolver.resolve()
    )?.trim();

    this.expectedFingerprint =
      configuredFingerprint && /^[a-f0-9]{64}$/i.test(configuredFingerprint)
        ? configuredFingerprint.toLowerCase()
        : null;
  }

  async verify(
    _untrustedResource?: string,
  ): Promise<DurableRealityProofVerification | null> {
    void _untrustedResource;
    if (this.expectedFingerprint === null) {
      return null;
    }

    // The target comes exclusively from trusted server-side configuration.
    // Any legacy caller-supplied resource is deliberately ignored.
    // Fail closed without a trusted attestation exchange and public key.
    const attestationExchange = this.attestationExchange;
    const attestationPublicKey = this.attestationPublicKey;

    if (!attestationExchange || !attestationPublicKey) {
      return null;
    }

    const challengeNow = this.now?.() ?? Date.now();
    const challenge = await attestationExchange.issueChallenge();
    const challengeExpiry = Date.parse(challenge.expiresAt);

    if (
      challenge.kind !== "MYSTICOS_REALITY_PROOF_CHALLENGE" ||
      challenge.version !== 1 ||
      typeof challenge.nonce !== "string" ||
      challenge.nonce.trim().length === 0 ||
      challenge.nonce.length > 256 ||
      challenge.targetUrl !== this.targetUrl ||
      !Number.isFinite(challengeExpiry) ||
      challengeExpiry <= challengeNow ||
      challengeExpiry - challengeNow > 300_000
    ) {
      throw new Error(
        "Reality Proof challenge is malformed, expired, or bound to another target",
      );
    }

    const attested = await attestationExchange.captureAndAttest(
      challenge.nonce,
    );

    // Require screenshot metadata to remain attached to the artifact whose
    // PNG digest is covered by the signed attestation.
    if (
      attested.runtimeObservation.source.url !== this.targetUrl ||
      attested.runtimeObservation.source.url !== attested.artifact.url ||
      attested.runtimeObservation.source.title !== attested.artifact.title ||
      attested.screenshot.mimeType !== "image/png" ||
      attested.screenshot.url !== attested.artifact.url ||
      attested.screenshot.title !== attested.artifact.title ||
      attested.screenshot.capturedAt !== attested.artifact.capturedAt ||
      attested.screenshot.viewport.width !== attested.artifact.viewport.width ||
      attested.screenshot.viewport.height !== attested.artifact.viewport.height
    ) {
      throw new Error(
        "Reality Proof screenshot metadata does not match its artifact",
      );
    }

    // Independently hash the received PNG bytes before issuing a capability.
    const attestationCapability = verifyRealityProofAttestationCapability(
      attested.artifact,
      attested.attestation,
      {
        publicKey: attestationPublicKey,
        expectedNonce: challenge.nonce,
        expectedTargetUrl: this.targetUrl,
        screenshotImageData: attested.screenshot.imageData,
        runtimeObservation: attested.runtimeObservation,
        maxAgeMs: this.attestationMaxAgeMs,
        nowMs: this.now?.() ?? Date.now(),
      },
    );

    const artifact = attested.artifact;
    const fingerprint = this.fingerprintAuthority.fingerprint(artifact);

    const result = this.verificationLifecycle.verify(
      artifact,
      this.expectedFingerprint,
      this.targetUrl,
      { attestationCapability },
    );

    if (fingerprint.fingerprint !== result.verification.fingerprint) {
      throw new Error(
        "Reality Proof fingerprint mismatch between authority and verification lifecycle",
      );
    }

    // Reject internally inconsistent verified results at the authority boundary.
    if (
      result.verification.verified &&
      (!result.verification.integrityValid ||
        !result.verification.proofValid ||
        !result.verification.targetUrlValid ||
        result.verification.fingerprint !== this.expectedFingerprint ||
        result.verification.expectedFingerprint !== this.expectedFingerprint)
    ) {
      throw new Error(
        "Reality Proof lifecycle returned an inconsistent verified result",
      );
    }

    // The marker must be persisted by the lifecycle, not decorated afterward.
    const historyEntries = result.history?.entries;
    const latestHistoryEntry = Array.isArray(historyEntries)
      ? historyEntries[historyEntries.length - 1]
      : undefined;

    const verificationReasons = result.verification?.reasons;
    const historyReasons = latestHistoryEntry?.reasons;
    const expectedHistoryState = result.verification?.verified
      ? "VERIFIED"
      : "REJECTED";

    if (
      !Array.isArray(verificationReasons) ||
      !verificationReasons.includes(ATTESTATION_VERIFIED_REASON) ||
      !latestHistoryEntry ||
      !Array.isArray(historyReasons) ||
      !historyReasons.includes(ATTESTATION_VERIFIED_REASON) ||
      latestHistoryEntry.proofFingerprint !== result.verification.fingerprint ||
      latestHistoryEntry.state !== expectedHistoryState ||
      latestHistoryEntry.verifiedAt !== result.verification.verifiedAt
    ) {
      throw new Error(
        "Reality Proof lifecycle failed to persist attestation provenance",
      );
    }

    return result.verification;
  }
}

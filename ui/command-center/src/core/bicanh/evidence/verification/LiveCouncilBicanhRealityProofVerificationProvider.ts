
import { LiveBrowserRealityProofArtifactProducer } from "../artifact/BrowserRealityProofArtifactProducer.js";
import type { BrowserRealityProofArtifactProducer } from "../artifact/BrowserRealityProofArtifactProducer.js";

import { Sha256BrowserRealityProofFingerprint } from "../fingerprint/Sha256BrowserRealityProofFingerprint.js";
import type { BrowserRealityProofFingerprintAuthority } from "../fingerprint/BrowserRealityProofFingerprintContract.js";

import type { CouncilBicanhRealityProofVerificationProvider } from "./CouncilBicanhRealityProofVerificationProvider.js";
import type { DurableRealityProofVerification } from "./DurableRealityProofVerificationContract.js";

import { DefaultRealityProofVerificationLifecycle } from "./RealityProofVerificationLifecycle.js";
import type { RealityProofVerificationLifecycle } from "./RealityProofVerificationLifecycleContract.js";

import { EnvironmentRealityProofExpectedFingerprintResolver } from "./RealityProofExpectedFingerprintResolver.js";
import type { RealityProofExpectedFingerprintResolver } from "./RealityProofExpectedFingerprintResolver.js";

export interface LiveCouncilBicanhRealityProofVerificationProviderOptions {
  readonly targetUrl?: string;
  readonly headless?: boolean;
  readonly expectedFingerprint?: string;
  readonly expectedFingerprintResolver?: RealityProofExpectedFingerprintResolver;
  readonly artifactProducer?: BrowserRealityProofArtifactProducer;
  readonly fingerprintAuthority?: BrowserRealityProofFingerprintAuthority;
  readonly verificationLifecycle?: RealityProofVerificationLifecycle;
}

export class LiveCouncilBicanhRealityProofVerificationProvider
  implements CouncilBicanhRealityProofVerificationProvider
{
  private readonly artifactProducer: BrowserRealityProofArtifactProducer;
  private readonly fingerprintAuthority: BrowserRealityProofFingerprintAuthority;
  private readonly verificationLifecycle: RealityProofVerificationLifecycle;
  private readonly expectedFingerprint: string | null;
  private readonly targetUrl: string;

  constructor(
    options: LiveCouncilBicanhRealityProofVerificationProviderOptions,
  ) {
    this.targetUrl =
      options.targetUrl ??
      process.env.MYSTICOS_REALITY_TARGET_URL ??
      "http://127.0.0.1:5173/";

    this.artifactProducer =
      options.artifactProducer ??
      new LiveBrowserRealityProofArtifactProducer({
        targetUrl: this.targetUrl,
        headless: options.headless ?? true,
      });

    this.fingerprintAuthority =
      options.fingerprintAuthority ??
      new Sha256BrowserRealityProofFingerprint();

    this.verificationLifecycle =
      options.verificationLifecycle ??
      new DefaultRealityProofVerificationLifecycle();

    const expectedFingerprintResolver =
      options.expectedFingerprintResolver ??
      new EnvironmentRealityProofExpectedFingerprintResolver();

    this.expectedFingerprint =
      options.expectedFingerprint ??
      expectedFingerprintResolver.resolve();
  }

  async verify(
    resource: string,
  ): Promise<DurableRealityProofVerification | null> {
    if (this.expectedFingerprint === null) {
      return null;
    }

    // The caller's requested resource must be the configured target. Do not
    // silently attest the configured page while a caller asked about another.
    let requestedUrl: URL;
    let configuredUrl: URL;
    try {
      requestedUrl = new URL(resource);
      configuredUrl = new URL(this.targetUrl);
    } catch {
      throw new Error("Reality Proof resource or configured target URL is invalid");
    }

    if (
      (requestedUrl.protocol !== "http:" && requestedUrl.protocol !== "https:") ||
      requestedUrl.href !== configuredUrl.href
    ) {
      throw new Error("Reality Proof requested resource does not match the configured target URL");
    }

    const artifact = await this.artifactProducer.produce();

    const fingerprint =
      this.fingerprintAuthority.fingerprint(artifact);

    const result = this.verificationLifecycle.verify(
      artifact,
      this.expectedFingerprint,
      this.targetUrl,
    );

    if (
      fingerprint.fingerprint !==
      result.verification.fingerprint
    ) {
      throw new Error(
        "Reality Proof fingerprint mismatch between authority and verification lifecycle",
      );
    }

    // A lifecycle/provider boundary is not trusted merely because it returns
    // a typed object. Do not allow an internally inconsistent "verified"
    // result to cross into Council authority.
    if (
      result.verification.verified &&
      (
        !result.verification.integrityValid ||
        !result.verification.proofValid ||
        !result.verification.targetUrlValid ||
        result.verification.fingerprint !== this.expectedFingerprint ||
        result.verification.expectedFingerprint !== this.expectedFingerprint
      )
    ) {
      throw new Error(
        "Reality Proof lifecycle returned an inconsistent verified result",
      );
    }

    return result.verification;
  }
}
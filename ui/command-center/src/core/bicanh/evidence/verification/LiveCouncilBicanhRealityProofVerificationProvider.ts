import {
  LiveBrowserRealityProofArtifactProducer,
} from "../artifact/BrowserRealityProofArtifactProducer.js";

import type {
  BrowserRealityProofArtifactProducer,
} from "../artifact/BrowserRealityProofArtifactProducer.js";

import {
  Sha256BrowserRealityProofFingerprint,
} from "../fingerprint/Sha256BrowserRealityProofFingerprint.js";

import type {
  BrowserRealityProofFingerprintAuthority,
} from "../fingerprint/BrowserRealityProofFingerprintContract.js";

import type {
  CouncilBicanhRealityProofVerificationProvider,
} from "./CouncilBicanhRealityProofVerificationProvider.js";

import type {
  DurableRealityProofVerification,
} from "./DurableRealityProofVerificationContract.js";

import {
  DefaultRealityProofVerificationLifecycle,
} from "./RealityProofVerificationLifecycle.js";

import type {
  RealityProofVerificationLifecycle,
} from "./RealityProofVerificationLifecycleContract.js";

import {
  EnvironmentRealityProofExpectedFingerprintResolver,
} from "./RealityProofExpectedFingerprintResolver.js";

import type {
  RealityProofExpectedFingerprintResolver,
} from "./RealityProofExpectedFingerprintResolver.js";


export interface LiveCouncilBicanhRealityProofVerificationProviderOptions {
  readonly targetUrl?: string;
  readonly headless?: boolean;
  readonly expectedFingerprint?: string;

  readonly expectedFingerprintResolver?:
  RealityProofExpectedFingerprintResolver;

  readonly artifactProducer?:
    BrowserRealityProofArtifactProducer;

  readonly fingerprintAuthority?:
    BrowserRealityProofFingerprintAuthority;

  readonly verificationLifecycle?:
    RealityProofVerificationLifecycle;
}

export class LiveCouncilBicanhRealityProofVerificationProvider
  implements CouncilBicanhRealityProofVerificationProvider
{
  private readonly artifactProducer:
    BrowserRealityProofArtifactProducer;

  private readonly fingerprintAuthority:
    BrowserRealityProofFingerprintAuthority;

  private readonly verificationLifecycle:
    RealityProofVerificationLifecycle;

 private readonly expectedFingerprint:
  string | null;

  constructor(
    options:
      LiveCouncilBicanhRealityProofVerificationProviderOptions,
  ) {
    this.artifactProducer =
      options.artifactProducer ??
      new LiveBrowserRealityProofArtifactProducer({
        targetUrl:
          options.targetUrl,
        headless:
          options.headless ?? true,
      });

    this.fingerprintAuthority =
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
  _resource: string,
): Promise<DurableRealityProofVerification | null> {
    if (this.expectedFingerprint === null) {
  return null;
}
    const artifact =
      await this.artifactProducer.produce();

    const fingerprint =
      this.fingerprintAuthority.fingerprint(
        artifact,
      );

    const result =
      this.verificationLifecycle.verify(
        artifact,
        this.expectedFingerprint,
      );

    if (
      fingerprint.fingerprint !==
      result.verification.fingerprint
    ) {
      throw new Error(
        "Reality Proof fingerprint mismatch between authority and verification lifecycle",
      );
    }

    return result.verification;
  }
}

import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract.js";
import type { BrowserRealityProofVerificationGate } from "./BrowserRealityProofVerificationContract.js";
import { DefaultBrowserRealityProofVerificationGate } from "./BrowserRealityProofVerificationGate.js";
import type { DurableRealityProofVerificationBuilder } from "./DurableRealityProofVerificationContract.js";
import { DefaultDurableRealityProofVerificationBuilder } from "./DurableRealityProofVerificationBuilder.js";
import type {
  RealityProofVerificationHistory,
  RealityProofVerificationHistoryAppender,
  RealityProofVerificationHistoryEntry,
} from "./RealityProofVerificationHistoryContract.js";
import { DefaultRealityProofVerificationHistoryAppender } from "./RealityProofVerificationHistoryAppender.js";
import type {
  RealityProofVerificationLifecycle,
  RealityProofVerificationLifecycleOptions,
  RealityProofVerificationLifecycleResult,
} from "./RealityProofVerificationLifecycleContract.js";
import {
  isRealityProofAttestationCapabilityFor,
} from "./RealityProofAttestation.js";

export interface RealityProofVerificationIdGenerator {
  next(): string;
}

export class DefaultRealityProofVerificationIdGenerator
  implements RealityProofVerificationIdGenerator
{
  next(): string {
    return `verification-${crypto.randomUUID()}`;
  }
}

export interface DefaultRealityProofVerificationLifecycleOptions {
  readonly gate?: BrowserRealityProofVerificationGate;
  readonly builder?: DurableRealityProofVerificationBuilder;
  readonly appender?: RealityProofVerificationHistoryAppender;
  readonly idGenerator?: RealityProofVerificationIdGenerator;
  readonly initialHistory?: RealityProofVerificationHistory;
}

export class DefaultRealityProofVerificationLifecycle
  implements RealityProofVerificationLifecycle
{
  private readonly gate: BrowserRealityProofVerificationGate;
  private readonly builder: DurableRealityProofVerificationBuilder;
  private readonly appender: RealityProofVerificationHistoryAppender;
  private readonly idGenerator: RealityProofVerificationIdGenerator;

  private history: RealityProofVerificationHistory;

  constructor(
    options: DefaultRealityProofVerificationLifecycleOptions = {},
  ) {
    this.gate =
      options.gate ?? new DefaultBrowserRealityProofVerificationGate();

    this.builder =
      options.builder ?? new DefaultDurableRealityProofVerificationBuilder();

    this.appender =
      options.appender ?? new DefaultRealityProofVerificationHistoryAppender();

    this.idGenerator =
      options.idGenerator ?? new DefaultRealityProofVerificationIdGenerator();

    this.history = options.initialHistory ?? {
      kind: "REALITY_PROOF_VERIFICATION_HISTORY",
      entries: [],
    };
  }

  verify(
    artifact: BrowserRealityProofArtifact,
    expectedFingerprint: string,
    expectedTargetUrl: string,
    additionalReasonsOrOptions:
      | readonly string[]
      | RealityProofVerificationLifecycleOptions = [],
  ): RealityProofVerificationLifecycleResult {
    const rawGateResult = this.gate.verify({
      artifact,
      expectedFingerprint,
      expectedTargetUrl,
    });

    const lifecycleOptions: RealityProofVerificationLifecycleOptions =
      Array.isArray(additionalReasonsOrOptions)
        ? { additionalReasons: additionalReasonsOrOptions }
        : (additionalReasonsOrOptions as RealityProofVerificationLifecycleOptions);

    // A caller-provided reason cannot establish signature authority.
    const additionalReasons = (
      lifecycleOptions.additionalReasons ?? []
    ).filter(
      (reason) =>
        reason !== "REALITY_PROOF_ATTESTATION_SIGNATURE_VALID",
    );

    const reasons = [
      ...rawGateResult.reasons,
      ...additionalReasons.filter(
        (reason) => !rawGateResult.reasons.includes(reason),
      ),
    ];

    // The capability is trusted only when issued by the attestation verifier
    // and bound to this exact artifact object and target URL.
    const signatureVerified = isRealityProofAttestationCapabilityFor(
      lifecycleOptions.attestationCapability,
      artifact,
      expectedTargetUrl,
    );

    if (
      signatureVerified &&
      !reasons.includes("REALITY_PROOF_ATTESTATION_SIGNATURE_VALID")
    ) {
      reasons.push("REALITY_PROOF_ATTESTATION_SIGNATURE_VALID");
    }

    const gateResult = {
      ...rawGateResult,
      reasons,
    };

    const verification = this.builder.build(gateResult);

    const entry: RealityProofVerificationHistoryEntry = {
      verificationId: this.idGenerator.next(),
      proofFingerprint: verification.fingerprint,
      state: verification.verified ? "VERIFIED" : "REJECTED",
      verifiedAt: verification.verifiedAt,
      reasons: [...verification.reasons],
    };

    this.history = this.appender.append(this.history, entry);

    return {
      verification,
      history: this.history,
    };
  }
}
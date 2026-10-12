
import type { BrowserRealityProofArtifact } from "../artifact/BrowserRealityProofArtifactContract";
import type { BrowserRealityProofVerificationGate } from "./BrowserRealityProofVerificationContract";
import { DefaultBrowserRealityProofVerificationGate } from "./BrowserRealityProofVerificationGate";
import type { DurableRealityProofVerificationBuilder } from "./DurableRealityProofVerificationContract";
import { DefaultDurableRealityProofVerificationBuilder } from "./DurableRealityProofVerificationBuilder";
import type {
  RealityProofVerificationHistory,
  RealityProofVerificationHistoryAppender,
  RealityProofVerificationHistoryEntry,
} from "./RealityProofVerificationHistoryContract";
import { DefaultRealityProofVerificationHistoryAppender } from "./RealityProofVerificationHistoryAppender";
import type {
  RealityProofVerificationLifecycle,
  RealityProofVerificationLifecycleResult,
} from "./RealityProofVerificationLifecycleContract";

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
      options.gate ??
      new DefaultBrowserRealityProofVerificationGate();

    this.builder =
      options.builder ??
      new DefaultDurableRealityProofVerificationBuilder();

    this.appender =
      options.appender ??
      new DefaultRealityProofVerificationHistoryAppender();

    this.idGenerator =
      options.idGenerator ??
      new DefaultRealityProofVerificationIdGenerator();

    this.history =
      options.initialHistory ?? {
        kind: "REALITY_PROOF_VERIFICATION_HISTORY",
        entries: [],
      };
  }

  verify(
    artifact: BrowserRealityProofArtifact,
    expectedFingerprint: string,
    expectedTargetUrl: string,
    additionalReasons: readonly string[] = [],
  ): RealityProofVerificationLifecycleResult {
    const rawGateResult = this.gate.verify({
      artifact,
      expectedFingerprint,
      expectedTargetUrl,
    });
    const gateResult = {
      ...rawGateResult,
      reasons: [
        ...rawGateResult.reasons,
        ...additionalReasons.filter(
          (reason) => !rawGateResult.reasons.includes(reason),
        ),
      ],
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
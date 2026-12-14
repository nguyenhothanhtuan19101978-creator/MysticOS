/**
 * Code-owned participant manifest for the P5.DO.3c quiescence coordinator.
 *
 * This manifest is intentionally static. Callers cannot register arbitrary
 * writers at runtime to make an incomplete freeze appear complete.
 */
const quiescenceParticipants = [
  "capture.worker.runtime",
  "capture.worker.direct",
  "capture.xosomb.direct",
  "attempt.bootstrap",
  "attempt.reserve",
  "attempt.renew",
  "attempt.mark-stored",
  "attempt.mark-audited",
  "audit.bootstrap",
  "audit.append",
  "audit.outbox.prepare",
  "audit.outbox.acknowledge",
  "audit.restore",
  "archive.bootstrap",
  "archive.append",
  "archive.restore",
  "activation.bootstrap",
  "activation.cas",
  "registry.bootstrap",
  "registry.register",
  "recovery.factory",
  "recovery.restore",
  "recovery.orchestrator",
  "anchor.prepared.bootstrap",
  "anchor.prepared.persist",
  "anchor.prepared.clear",
  "anchor.advance",
  "anchor.provider.cas",
  "object.publish",
] as const;

export const LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS = Object.freeze(
  quiescenceParticipants,
);

export type LotteryEvidenceCaptureQuiescenceParticipantId =
  (typeof LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS)[number];

/**
 * Each operation kind maps to every participant it may invoke while its one
 * durable operation lease is held. Nested operations must be a subset of the
 * parent operation's participant list.
 */
const operationPolicies = {
  "lottery-worker.capture": [
    "capture.worker.direct",
    "attempt.reserve",
    "attempt.renew",
    "attempt.mark-stored",
    "attempt.mark-audited",
    "object.publish",
    "audit.append",
    "audit.outbox.prepare",
    "archive.append",
    "audit.outbox.acknowledge",
    "anchor.advance",
    "anchor.prepared.persist",
    "anchor.prepared.clear",
    "anchor.provider.cas",
  ],
  "lottery-worker.runtime-capture": [
    "capture.worker.runtime",
    "capture.worker.direct",
    "attempt.reserve",
    "attempt.renew",
    "attempt.mark-stored",
    "attempt.mark-audited",
    "object.publish",
    "audit.append",
    "audit.outbox.prepare",
    "archive.append",
    "audit.outbox.acknowledge",
    "anchor.advance",
    "anchor.prepared.persist",
    "anchor.prepared.clear",
    "anchor.provider.cas",
  ],
  "xosomb.capture": [
    "capture.xosomb.direct",
    "attempt.reserve",
    "attempt.renew",
    "attempt.mark-stored",
    "attempt.mark-audited",
    "object.publish",
    "audit.append",
  ],
  "checkpoint.recovery": [
    "audit.outbox.prepare",
    "archive.append",
    "audit.outbox.acknowledge",
  ],
  "recovery.factory": [
    "recovery.factory",
    "audit.bootstrap",
    "archive.bootstrap",
  ],
  "recovery.restore": [
    "recovery.restore",
    "audit.restore",
    "archive.restore",
    "archive.append",
  ],
  "recovery.orchestrator": [
    "recovery.orchestrator",
    "recovery.factory",
    "audit.bootstrap",
    "archive.bootstrap",
    "activation.bootstrap",
    "registry.bootstrap",
    "recovery.restore",
    "audit.restore",
    "archive.restore",
    "archive.append",
    "registry.register",
    "activation.cas",
  ],
  "anchor.advance": [
    "anchor.advance",
    "anchor.prepared.persist",
    "anchor.prepared.clear",
    "anchor.provider.cas",
  ],
} as const satisfies Record<
  string,
  readonly LotteryEvidenceCaptureQuiescenceParticipantId[]
>;

for (const participants of Object.values(operationPolicies))
  Object.freeze(participants);
export const LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES =
  Object.freeze(operationPolicies);

export type LotteryEvidenceCaptureQuiescenceOperationKind =
  keyof typeof LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES;

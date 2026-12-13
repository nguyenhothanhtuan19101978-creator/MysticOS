import { readdirSync, readFileSync } from "node:fs";
import { relative, resolve, sep } from "node:path";
import * as ts from "typescript";
import { describe, expect, it } from "vitest";

import {
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS,
  type LotteryEvidenceCaptureQuiescenceParticipantId,
} from "./LotteryEvidenceCaptureQuiescenceParticipants.js";

const projectRoot = process.cwd();
const featureRoot = resolve(
  projectRoot,
  "tools/mystic-lottery-evidence-capture",
);

const featurePrefix = "tools/mystic-lottery-evidence-capture";
const featureSource = (name: string): string => `${featurePrefix}/${name}`;

const expectedParticipantOwners = {
  "capture.worker.runtime": [
    featureSource("LotteryEvidenceCaptureWorkerRuntime.ts"),
  ],
  "capture.worker.direct": [featureSource("LotteryEvidenceCaptureWorker.ts")],
  "capture.xosomb.direct": [featureSource("XosombCaptureExecutionWorker.ts")],
  "attempt.bootstrap": [
    featureSource("SqliteLotteryEvidenceCaptureAttemptLedger.ts"),
  ],
  "attempt.reserve": [
    featureSource("SqliteLotteryEvidenceCaptureAttemptLedger.ts"),
  ],
  "attempt.renew": [
    featureSource("SqliteLotteryEvidenceCaptureAttemptLedger.ts"),
  ],
  "attempt.mark-stored": [
    featureSource("SqliteLotteryEvidenceCaptureAttemptLedger.ts"),
  ],
  "attempt.mark-audited": [
    featureSource("SqliteLotteryEvidenceCaptureAttemptLedger.ts"),
  ],
  "audit.bootstrap": [
    featureSource("SqliteLotteryEvidenceCaptureAuditSink.ts"),
  ],
  "audit.append": [featureSource("SqliteLotteryEvidenceCaptureAuditSink.ts")],
  "audit.outbox.prepare": [
    featureSource("SqliteLotteryEvidenceCaptureAuditSink.ts"),
  ],
  "audit.outbox.acknowledge": [
    featureSource("SqliteLotteryEvidenceCaptureAuditSink.ts"),
  ],
  "audit.restore": [featureSource("SqliteLotteryEvidenceCaptureAuditSink.ts")],
  "archive.bootstrap": [
    featureSource(
      "SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts",
    ),
  ],
  "archive.append": [
    featureSource(
      "SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts",
    ),
    featureSource("LotteryEvidenceCaptureAuditCheckpointArchiveStore.ts"),
  ],
  "archive.restore": [
    featureSource(
      "SqliteLotteryEvidenceCaptureAuditCheckpointArchiveProvider.ts",
    ),
  ],
  "activation.bootstrap": [
    featureSource("SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts"),
  ],
  "activation.cas": [
    featureSource("SqliteLotteryEvidenceCaptureRecoveryActivationStore.ts"),
  ],
  "registry.bootstrap": [
    featureSource("LotteryEvidenceCaptureRecoveryTargetPairResolver.ts"),
  ],
  "registry.register": [
    featureSource("LotteryEvidenceCaptureRecoveryTargetPairResolver.ts"),
  ],
  "recovery.factory": [
    featureSource("LotteryEvidenceCaptureRecoveryTargetPairFactory.ts"),
  ],
  "recovery.restore": [
    featureSource("LotteryEvidenceCaptureSqliteRecovery.ts"),
    featureSource("LotteryEvidenceCaptureRecoveryDrill.ts"),
  ],
  "recovery.orchestrator": [
    featureSource("LotteryEvidenceCaptureRecoveryOrchestrator.ts"),
  ],
  "anchor.prepared.bootstrap": [
    featureSource("SqliteLotteryEvidenceCapturePreparedAnchorStore.ts"),
  ],
  "anchor.prepared.persist": [
    featureSource("SqliteLotteryEvidenceCapturePreparedAnchorStore.ts"),
  ],
  "anchor.prepared.clear": [
    featureSource("SqliteLotteryEvidenceCapturePreparedAnchorStore.ts"),
  ],
  "anchor.advance": [
    featureSource(
      "LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.ts",
    ),
  ],
  "anchor.provider.cas": [
    featureSource(
      "LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.ts",
    ),
  ],
  "object.publish": [
    featureSource("FileSystemLotteryEvidenceCaptureImmutableStore.ts"),
    "src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.ts",
  ],
} as const satisfies Record<
  LotteryEvidenceCaptureQuiescenceParticipantId,
  readonly string[]
>;

const expectedOperationOwners = {
  "lottery-worker.capture": [featureSource("LotteryEvidenceCaptureWorker.ts")],
  "lottery-worker.runtime-capture": [
    featureSource("LotteryEvidenceCaptureWorkerRuntime.ts"),
  ],
  "xosomb.capture": [featureSource("XosombCaptureExecutionWorker.ts")],
  "checkpoint.recovery": [
    featureSource("LotteryEvidenceCaptureWorker.ts"),
    featureSource("LotteryEvidenceCaptureAuditCheckpointArchiveCoordinator.ts"),
  ],
  "recovery.factory": [
    featureSource("LotteryEvidenceCaptureRecoveryTargetPairFactory.ts"),
  ],
  "recovery.restore": [
    featureSource("LotteryEvidenceCaptureSqliteRecovery.ts"),
    featureSource("LotteryEvidenceCaptureRecoveryDrill.ts"),
  ],
  "recovery.orchestrator": [
    featureSource("LotteryEvidenceCaptureRecoveryOrchestrator.ts"),
  ],
  "anchor.advance": [
    featureSource(
      "LotteryEvidenceCaptureIndependentRecoveryAnchorAdvancement.ts",
    ),
  ],
} as const satisfies Record<
  keyof typeof LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
  readonly string[]
>;

interface SourceReferences {
  readonly participants: Set<string>;
  readonly operations: Set<string>;
}

function collectProductionSources(directory: string): string[] {
  const files: string[] = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = resolve(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectProductionSources(fullPath));
      continue;
    }

    if (
      !entry.isFile() ||
      !entry.name.endsWith(".ts") ||
      entry.name.endsWith(".test.ts") ||
      entry.name.endsWith(".process-fixture.ts") ||
      entry.name.includes("TestSupport") ||
      entry.name.includes("TestTlsFixtures")
    ) {
      continue;
    }

    files.push(fullPath);
  }

  return files;
}

function projectRelativePath(path: string): string {
  return relative(projectRoot, path).split(sep).join("/");
}

function propertyName(name: ts.PropertyName): string | undefined {
  if (ts.isIdentifier(name) || ts.isStringLiteralLike(name)) {
    return name.text;
  }
  return undefined;
}

function scanSource(path: string): SourceReferences {
  const absolutePath = resolve(projectRoot, path);
  const sourceFile = ts.createSourceFile(
    absolutePath,
    readFileSync(absolutePath, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );

  const participants = new Set<string>();
  const operations = new Set<string>();

  const visit = (node: ts.Node): void => {
    if (ts.isCallExpression(node)) {
      const expression = node.expression;
      const firstArgument = node.arguments[0];

      if (ts.isPropertyAccessExpression(expression)) {
        const method = expression.name.text;

        if (
          method === "runOperation" &&
          firstArgument &&
          ts.isStringLiteralLike(firstArgument)
        ) {
          operations.add(firstArgument.text);
        }

        if (
          (method === "runParticipant" ||
            method === "runSynchronousParticipant") &&
          firstArgument &&
          ts.isStringLiteralLike(firstArgument)
        ) {
          participants.add(firstArgument.text);
        }
      }

      if (
        ts.isIdentifier(expression) &&
        expression.text === "constructLotteryEvidenceCaptureProtectedAdapter" &&
        firstArgument &&
        ts.isObjectLiteralExpression(firstArgument)
      ) {
        for (const property of firstArgument.properties) {
          if (
            ts.isPropertyAssignment(property) &&
            propertyName(property.name) === "participantId" &&
            ts.isStringLiteralLike(property.initializer)
          ) {
            participants.add(property.initializer.text);
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sourceFile);
  return { participants, operations };
}

const externalXosombAdapter = resolve(
  projectRoot,
  "src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.ts",
);

const sourcePaths = [
  ...collectProductionSources(featureRoot),
  externalXosombAdapter,
].map(projectRelativePath);

const sourceReferences = new Map<string, SourceReferences>(
  sourcePaths.map((path) => [path, scanSource(path)]),
);

const declaredParticipants = new Set<string>(
  LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS,
);
const declaredOperations = new Set<string>(
  Object.keys(LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES),
);

const foundParticipants = new Set<string>();
const foundOperations = new Set<string>();

for (const references of sourceReferences.values()) {
  for (const participant of references.participants) {
    foundParticipants.add(participant);
  }
  for (const operation of references.operations) {
    foundOperations.add(operation);
    if (declaredParticipants.has(operation)) {
      foundParticipants.add(operation);
    }
  }
}

describe("LotteryEvidenceCaptureQuiescenceSourceCoverage", () => {
  it("maps every declared participant to its production source owner", () => {
    const missing = LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_PARTICIPANTS.filter(
      (participant) => !foundParticipants.has(participant),
    );

    expect(missing).toEqual([]);

    for (const [participant, owners] of Object.entries(
      expectedParticipantOwners,
    )) {
      const hasOwnerCallsite = owners.some((owner) => {
        const references = sourceReferences.get(owner);
        return (
          references?.participants.has(participant) ||
          references?.operations.has(participant) ||
          false
        );
      });

      expect(
        hasOwnerCallsite,
        `Missing source callsite for ${participant}; expected owner: ${owners.join(", ")}`,
      ).toBe(true);
    }
  });

  it("maps every operation policy to a production runOperation callsite", () => {
    const declared = Object.keys(
      LOTTERY_EVIDENCE_CAPTURE_QUIESCENCE_OPERATION_POLICIES,
    ).sort();

    expect([...foundOperations].sort()).toEqual(declared);

    for (const [operation, owners] of Object.entries(expectedOperationOwners)) {
      const hasOwnerCallsite = owners.some((owner) =>
        sourceReferences.get(owner)?.operations.has(operation),
      );

      expect(
        hasOwnerCallsite,
        `Missing runOperation callsite for ${operation}; expected owner: ${owners.join(", ")}`,
      ).toBe(true);
    }
  });

  it("rejects undeclared participant and operation wrapper identifiers", () => {
    const unknownParticipants = [...foundParticipants].filter(
      (participant) => !declaredParticipants.has(participant),
    );
    const unknownOperations = [...foundOperations].filter(
      (operation) => !declaredOperations.has(operation),
    );

    expect(unknownParticipants).toEqual([]);
    expect(unknownOperations).toEqual([]);
  });
});

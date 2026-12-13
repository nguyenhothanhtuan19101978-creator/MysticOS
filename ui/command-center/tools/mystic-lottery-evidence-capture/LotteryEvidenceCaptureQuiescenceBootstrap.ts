import {
  canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath,
  isSameLotteryEvidenceCaptureQuiescenceDatabaseFile,
  LotteryEvidenceCaptureQuiescenceCoordinator,
  type LotteryEvidenceCaptureQuiescenceCoordinatorOptions,
} from "./LotteryEvidenceCaptureQuiescenceCoordinator.js";
import type { LotteryEvidenceCaptureQuiescenceParticipantId } from "./LotteryEvidenceCaptureQuiescenceParticipants.js";

const EXPECTED_STORAGE_SCHEMA_VERSION = 3;

const bootstrapParticipantIds = [
  "attempt.bootstrap",
  "audit.bootstrap",
  "archive.bootstrap",
  "activation.bootstrap",
  "registry.bootstrap",
  "anchor.prepared.bootstrap",
] as const satisfies readonly LotteryEvidenceCaptureQuiescenceParticipantId[];

export type LotteryEvidenceCaptureQuiescenceBootstrapParticipantId =
  (typeof bootstrapParticipantIds)[number];

export type LotteryEvidenceCaptureQuiescenceHostOptions = Pick<
  LotteryEvidenceCaptureQuiescenceCoordinatorOptions,
  "databasePath" | "busyTimeoutMs" | "ownerTerminationAuthorities"
>;

const bootstrapParticipantSet = new Set<string>(bootstrapParticipantIds);
const activeHostTokensByDatabasePath = new Map<string, object>();

export interface LotteryEvidenceCaptureQuiescenceCoordinatorDependency {
  readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinator;
  readonly coordinatorId: string;
  readonly databasePath: string;
  readonly participantManifestDigest: string;
}

export interface LotteryEvidenceCaptureQuiescenceHost {
  readonly dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  close(): void;
}

interface DependencyRecord {
  readonly coordinator: LotteryEvidenceCaptureQuiescenceCoordinator;
  readonly coordinatorId: string;
  readonly databasePath: string;
  readonly participantManifestDigest: string;
}

const issuedDependencies = new WeakMap<object, DependencyRecord>();

function requireDependency(value: unknown): DependencyRecord {
  if (typeof value !== "object" || value === null) {
    throw new Error(
      "A canonical quiescence coordinator dependency is required",
    );
  }

  const record = issuedDependencies.get(value);
  if (!record) {
    throw new Error(
      "Quiescence coordinator dependency was not issued by the canonical host bootstrap",
    );
  }

  const dependency =
    value as LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
  if (
    dependency.coordinator !== record.coordinator ||
    dependency.coordinatorId !== record.coordinatorId ||
    dependency.databasePath !== record.databasePath ||
    dependency.participantManifestDigest !== record.participantManifestDigest ||
    !Object.isFrozen(dependency)
  ) {
    throw new Error("Quiescence coordinator dependency identity was altered");
  }

  if (!activeHostTokensByDatabasePath.has(record.databasePath)) {
    throw new Error(
      "Canonical quiescence coordinator host is no longer registered",
    );
  }

  const status = record.coordinator.getStatus();
  if (
    status.schemaVersion !== EXPECTED_STORAGE_SCHEMA_VERSION ||
    status.participantManifestDigest !== record.participantManifestDigest ||
    record.coordinator.coordinatorId !== record.coordinatorId ||
    record.coordinator.databasePath !== record.databasePath ||
    record.coordinator.participantManifestDigest !==
      record.participantManifestDigest
  ) {
    throw new Error(
      "Quiescence coordinator dependency has an incompatible schema, path or participant manifest",
    );
  }

  return record;
}

/**
 * Initialize the one coordinator instance owned by a host composition.
 *
 * Host identity and clock values are taken from the running process, not from
 * configuration. This opens only the coordinator control-plane database; it
 * constructs no evidence adapters and registers no route, scheduler or worker.
 */
export function openLotteryEvidenceCaptureQuiescenceHost(
  options: LotteryEvidenceCaptureQuiescenceHostOptions,
): LotteryEvidenceCaptureQuiescenceHost {
  const databasePath = canonicalizeLotteryEvidenceCaptureQuiescenceDatabasePath(
    options.databasePath,
  );
  const alreadyOpenForSameDatabaseFile = [
    ...activeHostTokensByDatabasePath.keys(),
  ].some(
    (activeDatabasePath) =>
      databasePath === activeDatabasePath ||
      isSameLotteryEvidenceCaptureQuiescenceDatabaseFile(
        databasePath,
        activeDatabasePath,
      ),
  );
  if (alreadyOpenForSameDatabaseFile) {
    throw new Error(
      "A canonical quiescence coordinator host is already open for this database path",
    );
  }

  const hostToken = Object.freeze({});
  activeHostTokensByDatabasePath.set(databasePath, hostToken);
  let coordinator: LotteryEvidenceCaptureQuiescenceCoordinator | null = null;

  try {
    const coordinatorOptions: LotteryEvidenceCaptureQuiescenceCoordinatorOptions =
      {
        databasePath,
        ...(options.busyTimeoutMs === undefined
          ? {}
          : { busyTimeoutMs: options.busyTimeoutMs }),
        ...(options.ownerTerminationAuthorities === undefined
          ? {}
          : {
              ownerTerminationAuthorities: options.ownerTerminationAuthorities,
            }),
      };
    coordinator = new LotteryEvidenceCaptureQuiescenceCoordinator(
      coordinatorOptions,
    );

    const status = coordinator.getStatus();
    if (
      status.schemaVersion !== EXPECTED_STORAGE_SCHEMA_VERSION ||
      status.participantManifestDigest !==
        coordinator.participantManifestDigest ||
      coordinator.databasePath !== databasePath
    ) {
      throw new Error(
        "Canonical quiescence coordinator bootstrap returned an incompatible schema, path or manifest",
      );
    }

    const dependency: LotteryEvidenceCaptureQuiescenceCoordinatorDependency =
      Object.freeze({
        coordinator,
        coordinatorId: coordinator.coordinatorId,
        databasePath,
        participantManifestDigest: coordinator.participantManifestDigest,
      });

    issuedDependencies.set(dependency, {
      coordinator,
      coordinatorId: coordinator.coordinatorId,
      databasePath,
      participantManifestDigest: coordinator.participantManifestDigest,
    });

    let closed = false;
    return Object.freeze({
      dependency,
      close() {
        if (closed) return;
        coordinator?.close();
        closed = true;
        if (activeHostTokensByDatabasePath.get(databasePath) === hostToken) {
          activeHostTokensByDatabasePath.delete(databasePath);
        }
      },
    });
  } catch (error) {
    let closeFailed = false;
    let closeError: unknown;
    if (coordinator !== null) {
      try {
        coordinator.close();
      } catch (failure) {
        closeFailed = true;
        closeError = failure;
      }
    }

    if (
      !closeFailed &&
      activeHostTokensByDatabasePath.get(databasePath) === hostToken
    ) {
      activeHostTokensByDatabasePath.delete(databasePath);
    }

    const message =
      error instanceof Error ? error.message : "unknown bootstrap error";
    if (closeFailed) {
      throw new AggregateError(
        [error, closeError],
        "Canonical quiescence coordinator host bootstrap failed and cleanup could not close the coordinator; path ownership remains reserved",
        { cause: error },
      );
    }
    throw new Error(
      "Canonical quiescence coordinator host bootstrap failed: " + message,
      { cause: error },
    );
  }
}

/**
 * Validate that every protected component in one composition receives the
 * exact same coordinator instance, canonical database path and manifest.
 */
export function assertLotteryEvidenceCaptureQuiescenceDependencyGraph(
  dependencies: readonly unknown[],
): LotteryEvidenceCaptureQuiescenceCoordinatorDependency {
  if (!Array.isArray(dependencies) || dependencies.length === 0) {
    throw new Error(
      "A quiescence coordinator dependency graph must contain at least one component",
    );
  }

  const firstValue = dependencies[0];
  const first = requireDependency(firstValue);
  for (const value of dependencies.slice(1)) {
    const next = requireDependency(value);
    if (
      next.coordinator !== first.coordinator ||
      next.coordinatorId !== first.coordinatorId ||
      next.databasePath !== first.databasePath ||
      next.participantManifestDigest !== first.participantManifestDigest
    ) {
      throw new Error(
        "Protected components must share one canonical quiescence coordinator instance and manifest",
      );
    }
  }

  return firstValue as LotteryEvidenceCaptureQuiescenceCoordinatorDependency;
}

/**
 * Run synchronous adapter construction/DDL under its code-owned bootstrap
 * participant. Dependency validation happens before the factory callback, so
 * a missing, forged or closed coordinator cannot touch an evidence-store path.
 */
export function constructLotteryEvidenceCaptureProtectedAdapter<T>(input: {
  readonly dependency: unknown;
  readonly participantId: LotteryEvidenceCaptureQuiescenceBootstrapParticipantId;
  readonly construct: () => T;
}): T {
  if (
    typeof input !== "object" ||
    input === null ||
    typeof input.construct !== "function"
  ) {
    throw new Error("A protected adapter constructor callback is required");
  }
  if (!bootstrapParticipantSet.has(input.participantId)) {
    throw new Error(
      "Protected adapter construction requires a declared bootstrap participant",
    );
  }

  const record = requireDependency(input.dependency);
  return record.coordinator.runSynchronousParticipant(
    input.participantId,
    input.construct,
  );
}

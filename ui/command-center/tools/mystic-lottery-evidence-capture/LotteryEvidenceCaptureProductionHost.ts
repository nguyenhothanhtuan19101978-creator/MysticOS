import { randomBytes, randomUUID } from "node:crypto";
import { existsSync, lstatSync, realpathSync, statSync } from "node:fs";
import {
  dirname,
  isAbsolute,
  join,
  parse,
  relative,
  resolve,
  sep,
} from "node:path";
import { LotteryEvidenceCaptureHttpsTransport } from "./LotteryEvidenceCaptureHttpsTransport.js";
import {
  openLotteryEvidenceCaptureQuiescenceHost,
  type LotteryEvidenceCaptureQuiescenceHost,
  type LotteryEvidenceCaptureQuiescenceCoordinatorDependency,
} from "./LotteryEvidenceCaptureQuiescenceBootstrap.js";
import { SqliteLotteryEvidenceCaptureAttemptLedger } from "./SqliteLotteryEvidenceCaptureAttemptLedger.js";
import { SqliteLotteryEvidenceCaptureAuditSink } from "./SqliteLotteryEvidenceCaptureAuditSink.js";
import { WindowsObjectPublicationPipeClient } from "./WindowsObjectPublicationPipeClient.js";
import { LotteryEvidenceCaptureWorker } from "./LotteryEvidenceCaptureWorker.js";
import { MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS } from "../../src/features/mystic-number-lab/contracts/LotteryEvidenceCaptureManifestContracts.js";
import { validateLotteryEvidenceCaptureResolvedAddresses } from "./LotteryEvidenceCaptureNetworkPolicy.js";
import { XosombLotteryEvidenceCaptureHttpsTransport } from "./XosombLotteryEvidenceCaptureHttpsTransport.js";
import { XosombCaptureExecutionWorker } from "./XosombCaptureExecutionWorker.js";
import { XosombCaptureExecutionAdapter } from "../../src/features/mystic-number-lab/ingestion/xosomb/XosombCaptureExecutionAdapter.js";

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
const MAX_RESPONSE_BYTES = 64 * 1024 * 1024;
const MAX_TIMEOUT_MS = 10 * 60 * 1000;
const MAX_LEASE_DURATION_MS = 60 * 60 * 1000;

export interface LotteryEvidenceCaptureProductionConfig {
  readonly schemaVersion: 1;
  /** Existing, pre-provisioned and non-reparse-point Data Root. */
  readonly dataRoot: string;
  /** All paths are relative to dataRoot; directories must already exist. */
  readonly paths: {
    readonly coordinatorDatabase: string;
    readonly attemptLedgerDatabase: string;
    readonly auditDatabase: string;
    readonly objectStoreDirectory: string;
  };
  readonly limits: {
    readonly maxResponseBytes: number;
    readonly timeoutMs: number;
    readonly leaseDurationMs: number;
  };
  readonly identity: {
    readonly workerVersion: string;
    readonly policyVersion: string;
  };
}

export interface ResolvedLotteryEvidenceCaptureProductionConfig {
  readonly source: LotteryEvidenceCaptureProductionConfig;
  readonly dataRoot: string;
  readonly coordinatorDatabase: string;
  readonly attemptLedgerDatabase: string;
  readonly auditDatabase: string;
  readonly objectStoreDirectory: string;
}

export type LotteryEvidenceCaptureProductionStatus = ReturnType<
  LotteryEvidenceCaptureQuiescenceCoordinatorDependency["coordinator"]["getStatus"]
>;

export interface LotteryEvidenceCaptureProductionHost {
  getStatus(): LotteryEvidenceCaptureProductionStatus;
  getStorageCapabilities(): ReturnType<
    WindowsObjectPublicationPipeClient["getDurabilityCapabilities"]
  >;
  captureLotteryEvidence(
    request: unknown,
    captureAttemptId: string,
  ): ReturnType<LotteryEvidenceCaptureWorker["capture"]>;
  executeXosombCapture(
    input: Parameters<XosombCaptureExecutionWorker["execute"]>[0],
    captureAttemptId: string,
  ): ReturnType<XosombCaptureExecutionWorker["execute"]>;
  close(): Promise<void>;
}

function hasExactKeys(
  value: Record<string, unknown>,
  expected: readonly string[],
): boolean {
  const actual = Object.keys(value).sort();
  const target = [...expected].sort();
  return (
    actual.length === target.length &&
    actual.every((key, index) => key === target[index])
  );
}

function requireRecord(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(label + " must be a JSON object");
  }
  return value as Record<string, unknown>;
}

function requireRelativePath(value: unknown, label: string): string {
  if (
    typeof value !== "string" ||
    value.trim() !== value ||
    value.length === 0 ||
    value.includes("\0") ||
    isAbsolute(value)
  ) {
    throw new Error(label + " must be a non-empty relative path");
  }
  const normalized = value.replace(/[\\/]+/g, sep);
  if (
    /^[A-Za-z]:/.test(normalized) ||
    normalized.split(sep).some((part) => part === "." || part === "..")
  ) {
    throw new Error(
      label + " must not contain absolute, dot or traversal path segments",
    );
  }
  return normalized;
}

function requirePositiveInteger(
  value: unknown,
  label: string,
  maximum: number,
): number {
  if (
    typeof value !== "number" ||
    !Number.isSafeInteger(value) ||
    value < 1 ||
    value > maximum
  ) {
    throw new Error(
      label + " must be a positive safe integer no greater than " + maximum,
    );
  }
  return value;
}

function requireVersion(value: unknown, label: string): string {
  if (typeof value !== "string" || !ID_PATTERN.test(value)) {
    throw new Error(label + " must be a stable ASCII identifier");
  }
  return value;
}

export function parseLotteryEvidenceCaptureProductionConfig(
  value: unknown,
): LotteryEvidenceCaptureProductionConfig {
  const root = requireRecord(value, "Production config");
  if (
    !hasExactKeys(root, [
      "schemaVersion",
      "dataRoot",
      "paths",
      "limits",
      "identity",
    ]) ||
    root.schemaVersion !== 1 ||
    typeof root.dataRoot !== "string" ||
    root.dataRoot.trim() !== root.dataRoot ||
    !isAbsolute(root.dataRoot) ||
    /^(?:\\\\|\/\/)/.test(root.dataRoot)
  ) {
    throw new Error("Production config schema is invalid or unsupported");
  }

  const paths = requireRecord(root.paths, "Production config paths");
  if (
    !hasExactKeys(paths, [
      "coordinatorDatabase",
      "attemptLedgerDatabase",
      "auditDatabase",
      "objectStoreDirectory",
    ])
  ) {
    throw new Error(
      "Production config paths contain missing or unknown fields",
    );
  }

  const limits = requireRecord(root.limits, "Production config limits");
  if (
    !hasExactKeys(limits, ["maxResponseBytes", "timeoutMs", "leaseDurationMs"])
  ) {
    throw new Error(
      "Production config limits contain missing or unknown fields",
    );
  }

  const identity = requireRecord(root.identity, "Production config identity");
  if (!hasExactKeys(identity, ["workerVersion", "policyVersion"])) {
    throw new Error(
      "Production config identity contains missing or unknown fields",
    );
  }

  const maxResponseBytes = requirePositiveInteger(
    limits.maxResponseBytes,
    "maxResponseBytes",
    MAX_RESPONSE_BYTES,
  );
  const timeoutMs = requirePositiveInteger(
    limits.timeoutMs,
    "timeoutMs",
    MAX_TIMEOUT_MS,
  );
  const leaseDurationMs = requirePositiveInteger(
    limits.leaseDurationMs,
    "leaseDurationMs",
    MAX_LEASE_DURATION_MS,
  );
  if (leaseDurationMs <= timeoutMs) {
    throw new Error("leaseDurationMs must be greater than timeoutMs");
  }

  return Object.freeze({
    schemaVersion: 1,
    dataRoot: root.dataRoot,
    paths: Object.freeze({
      coordinatorDatabase: requireRelativePath(
        paths.coordinatorDatabase,
        "coordinatorDatabase",
      ),
      attemptLedgerDatabase: requireRelativePath(
        paths.attemptLedgerDatabase,
        "attemptLedgerDatabase",
      ),
      auditDatabase: requireRelativePath(paths.auditDatabase, "auditDatabase"),
      objectStoreDirectory: requireRelativePath(
        paths.objectStoreDirectory,
        "objectStoreDirectory",
      ),
    }),
    limits: Object.freeze({
      maxResponseBytes,
      timeoutMs,
      leaseDurationMs,
    }),
    identity: Object.freeze({
      workerVersion: requireVersion(identity.workerVersion, "workerVersion"),
      policyVersion: requireVersion(identity.policyVersion, "policyVersion"),
    }),
  });
}

function assertRealDirectory(path: string, label: string): string {
  const absolutePath = resolve(path);
  const parsedPath = parse(absolutePath);
  const components = absolutePath
    .slice(parsedPath.root.length)
    .split(sep)
    .filter(Boolean);
  let current = parsedPath.root;

  try {
    const rootStat = lstatSync(current);
    if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) {
      throw new Error(label + " path root is not a real directory");
    }
    for (const component of components) {
      current = join(current, component);
      const componentStat = lstatSync(current);
      if (!componentStat.isDirectory() || componentStat.isSymbolicLink()) {
        throw new Error(
          label + " path contains a non-directory or reparse point",
        );
      }
    }
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("is not a real directory") ||
        error.message.includes("reparse point"))
    ) {
      throw error;
    }
    throw new Error(label + " and every parent directory must already exist", {
      cause: error,
    });
  }
  return realpathSync(absolutePath);
}

function assertExistingDirectoryTree(
  dataRoot: string,
  directoryPath: string,
  label: string,
): void {
  const relativePath = relative(dataRoot, directoryPath);
  if (
    relativePath === ".." ||
    relativePath.startsWith(".." + sep) ||
    isAbsolute(relativePath)
  ) {
    throw new Error(label + " resolves outside Data Root");
  }

  let current = dataRoot;
  if (relativePath === "") return;
  for (const part of relativePath.split(sep)) {
    current = join(current, part);
    let stat;
    try {
      stat = lstatSync(current);
    } catch {
      throw new Error(label + " parent directories must already exist");
    }
    if (!stat.isDirectory() || stat.isSymbolicLink()) {
      throw new Error(
        label + " parent path contains a non-directory or reparse point",
      );
    }
  }
}

function assertDatabaseFile(path: string, label: string): void {
  if (!existsSync(path)) return;
  const stat = lstatSync(path);
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error(label + " must be a regular file, not a reparse point");
  }
}

export function resolveLotteryEvidenceCaptureProductionConfig(
  value: unknown,
): ResolvedLotteryEvidenceCaptureProductionConfig {
  const config = parseLotteryEvidenceCaptureProductionConfig(value);
  const suppliedRoot = resolve(config.dataRoot);
  const dataRoot = assertRealDirectory(suppliedRoot, "Data Root");
  const resolvePath = (relativePath: string, label: string): string => {
    const candidate = resolve(dataRoot, relativePath);
    const pathFromRoot = relative(dataRoot, candidate);
    if (
      pathFromRoot === ".." ||
      pathFromRoot.startsWith(".." + sep) ||
      isAbsolute(pathFromRoot)
    ) {
      throw new Error(label + " resolves outside Data Root");
    }
    return candidate;
  };

  const coordinatorDatabase = resolvePath(
    config.paths.coordinatorDatabase,
    "coordinatorDatabase",
  );
  const attemptLedgerDatabase = resolvePath(
    config.paths.attemptLedgerDatabase,
    "attemptLedgerDatabase",
  );
  const auditDatabase = resolvePath(
    config.paths.auditDatabase,
    "auditDatabase",
  );
  const objectStoreDirectory = resolvePath(
    config.paths.objectStoreDirectory,
    "objectStoreDirectory",
  );

  for (const [path, label] of [
    [coordinatorDatabase, "coordinatorDatabase"],
    [attemptLedgerDatabase, "attemptLedgerDatabase"],
    [auditDatabase, "auditDatabase"],
  ] as const) {
    assertExistingDirectoryTree(dataRoot, dirname(path), label);
    assertDatabaseFile(path, label);
  }
  assertExistingDirectoryTree(
    dataRoot,
    objectStoreDirectory,
    "objectStoreDirectory",
  );
  assertRealDirectory(objectStoreDirectory, "objectStoreDirectory");

  const databasePaths = [
    coordinatorDatabase,
    attemptLedgerDatabase,
    auditDatabase,
  ];
  const normalized = databasePaths.map((path) =>
    resolve(path)
      .replace(/[\\/]+/g, "\\")
      .toLowerCase(),
  );
  if (new Set(normalized).size !== normalized.length) {
    throw new Error(
      "Coordinator, attempt and audit databases must be distinct files",
    );
  }

  return Object.freeze({
    source: config,
    dataRoot,
    coordinatorDatabase,
    attemptLedgerDatabase,
    auditDatabase,
    objectStoreDirectory,
  });
}

function assertDistinctExistingDatabaseFiles(paths: readonly string[]): void {
  for (let left = 0; left < paths.length; left += 1) {
    for (let right = left + 1; right < paths.length; right += 1) {
      const leftPath = paths[left]!;
      const rightPath = paths[right]!;
      if (existsSync(leftPath) && existsSync(rightPath)) {
        const leftInfo = statSync(leftPath, { bigint: true });
        const rightInfo = statSync(rightPath, { bigint: true });
        if (
          (leftInfo.dev !== 0n &&
            leftInfo.ino !== 0n &&
            leftInfo.dev === rightInfo.dev &&
            leftInfo.ino === rightInfo.ino) ||
          realpathSync(leftPath) === realpathSync(rightPath)
        ) {
          throw new Error(
            "Protected SQLite database paths resolve to the same file",
          );
        }
      }
    }
  }
}

class ProductionHost implements LotteryEvidenceCaptureProductionHost {
  private activeOperations = 0;
  private closing = false;
  private closed = false;
  private closePromise: Promise<void> | null = null;
  private resolveDrain: (() => void) | null = null;

  readonly coordinatorHost: LotteryEvidenceCaptureQuiescenceHost;
  readonly ledger: SqliteLotteryEvidenceCaptureAttemptLedger;
  readonly audit: SqliteLotteryEvidenceCaptureAuditSink;
  readonly immutableStore: WindowsObjectPublicationPipeClient;
  readonly lotteryWorker: LotteryEvidenceCaptureWorker;
  readonly xosombWorker: XosombCaptureExecutionWorker;

  constructor(
    coordinatorHost: LotteryEvidenceCaptureQuiescenceHost,
    ledger: SqliteLotteryEvidenceCaptureAttemptLedger,
    audit: SqliteLotteryEvidenceCaptureAuditSink,
    immutableStore: WindowsObjectPublicationPipeClient,
    lotteryWorker: LotteryEvidenceCaptureWorker,
    xosombWorker: XosombCaptureExecutionWorker,
  ) {
    this.coordinatorHost = coordinatorHost;
    this.ledger = ledger;
    this.audit = audit;
    this.immutableStore = immutableStore;
    this.lotteryWorker = lotteryWorker;
    this.xosombWorker = xosombWorker;
  }

  getStatus(): LotteryEvidenceCaptureProductionStatus {
    this.assertOpen();
    return this.coordinatorHost.dependency.coordinator.getStatus();
  }

  getStorageCapabilities(): ReturnType<
    FileSystemLotteryEvidenceCaptureImmutableStore["getDurabilityCapabilities"]
  > {
    this.assertOpen();
    return this.immutableStore.getDurabilityCapabilities();
  }

  captureLotteryEvidence(
    request: unknown,
    captureAttemptId: string,
  ): ReturnType<LotteryEvidenceCaptureWorker["capture"]> {
    return this.runOperation(() =>
      this.lotteryWorker.capture(request, captureAttemptId),
    );
  }

  executeXosombCapture(
    input: Parameters<XosombCaptureExecutionWorker["execute"]>[0],
    captureAttemptId: string,
  ): ReturnType<XosombCaptureExecutionWorker["execute"]> {
    return this.runOperation(() =>
      this.xosombWorker.execute(input, captureAttemptId),
    );
  }

  private runOperation<T>(work: () => Promise<T>): Promise<T> {
    this.assertOpen();
    this.activeOperations += 1;
    let operation: Promise<T>;
    try {
      operation = Promise.resolve(work());
    } catch (error) {
      this.releaseOperation();
      return Promise.reject(error);
    }
    return operation.finally(() => this.releaseOperation());
  }

  private releaseOperation(): void {
    this.activeOperations -= 1;
    if (this.closing && this.activeOperations === 0) {
      this.resolveDrain?.();
      this.resolveDrain = null;
    }
  }

  private assertOpen(): void {
    if (this.closed || this.closing) {
      throw new Error(
        "Lottery Evidence Capture production host is closing or closed",
      );
    }
  }

  close(): Promise<void> {
    if (this.closePromise) return this.closePromise;
    this.closing = true;
    this.closePromise = (async () => {
      if (this.activeOperations > 0) {
        await new Promise<void>((resolveDrain) => {
          this.resolveDrain = resolveDrain;
        });
      }
      const failures: unknown[] = [];
      for (const closeResource of [
        () => this.ledger.close(),
        () => this.audit.close(),
        () => this.coordinatorHost.close(),
      ]) {
        try {
          closeResource();
        } catch (error) {
          failures.push(error);
        }
      }
      this.closed = true;
      if (failures.length > 0) {
        throw new AggregateError(
          failures,
          "Lottery Evidence Capture production host could not close every resource",
        );
      }
    })();
    return this.closePromise;
  }
}

/**
 * Creates one headless host for both supported capture Workers.
 *
 * This minimal profile intentionally does not create the pointer-based
 * WorkerRuntime: that runtime requires a previously verified recovery pointer
 * and trusted archive material. It also does not enable checkpoint signing or
 * independent-anchor writes when their keys/providers have not been supplied.
 */
export function openLotteryEvidenceCaptureProductionHost(
  value: unknown,
  options: { readonly objectPublicationPipePath: string },
): LotteryEvidenceCaptureProductionHost {
  const config = resolveLotteryEvidenceCaptureProductionConfig(value);
  assertDistinctExistingDatabaseFiles([
    config.coordinatorDatabase,
    config.attemptLedgerDatabase,
    config.auditDatabase,
  ]);

  const coordinatorHost = openLotteryEvidenceCaptureQuiescenceHost({
    databasePath: config.coordinatorDatabase,
  });
  let ledger: SqliteLotteryEvidenceCaptureAttemptLedger | undefined;
  let audit: SqliteLotteryEvidenceCaptureAuditSink | undefined;
  try {
    const dependency = coordinatorHost.dependency;
    const status = dependency.coordinator.getStatus();
    if (status.mode !== "OPEN") {
      throw new Error(
        "Lottery Evidence Capture startup requires coordinator mode OPEN",
      );
    }

    ledger = new SqliteLotteryEvidenceCaptureAttemptLedger(
      config.attemptLedgerDatabase,
      dependency,
    );
    audit = new SqliteLotteryEvidenceCaptureAuditSink(
      config.auditDatabase,
      dependency,
    );
    const immutableStore = new WindowsObjectPublicationPipeClient(
      {
        pipePath: options.objectPublicationPipePath,
        maximumObjectBytes: config.source.limits.maxResponseBytes,
        timeoutMs: config.source.limits.timeoutMs,
      },
      dependency,
    );
    const now = () => new Date();
    const leaseOwner = "mysticos-capture-" + randomUUID();
    const createLeaseToken = () => randomBytes(32).toString("base64url");
    const workerOptions = {
      dependency,
      store: immutableStore,
      audit,
      ledger,
      maxResponseBytes: config.source.limits.maxResponseBytes,
      timeoutMs: config.source.limits.timeoutMs,
      leaseOwner,
      createLeaseToken,
      leaseDurationMs: config.source.limits.leaseDurationMs,
      workerVersion: config.source.identity.workerVersion,
      policyVersion: config.source.identity.policyVersion,
      now,
    };

    const lotteryWorker = new LotteryEvidenceCaptureWorker({
      ...workerOptions,
      transport: new LotteryEvidenceCaptureHttpsTransport(),
    });

    const xosombImmutableStore = {
      putIfAbsent: (input: {
        readonly key: string;
        readonly bytes: Uint8Array;
        readonly contentHash: string;
      }) =>
        immutableStore.putIfAbsent({
          key: input.key,
          bytes: input.bytes,
          contentHash: input.contentHash,
        }),
    };
    const xosombTransport = new XosombLotteryEvidenceCaptureHttpsTransport();
    const xosombAdapter = new XosombCaptureExecutionAdapter({
      dependency,
      transport: xosombTransport,
      store: xosombImmutableStore,
      maxResponseBytes: config.source.limits.maxResponseBytes,
      maxRedirects: MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS,
      timeoutMs: config.source.limits.timeoutMs,
      validateResolvedAddresses: (addresses) =>
        validateLotteryEvidenceCaptureResolvedAddresses(addresses).valid,
      workerVersion: config.source.identity.workerVersion,
      policyVersion: config.source.identity.policyVersion,
      now,
    });
    const xosombWorker = new XosombCaptureExecutionWorker({
      dependency,
      adapter: xosombAdapter,
      ledger,
      audit,
      leaseOwner,
      createLeaseToken,
      leaseDurationMs: config.source.limits.leaseDurationMs,
      now,
    });

    return new ProductionHost(
      coordinatorHost,
      ledger,
      audit,
      immutableStore,
      lotteryWorker,
      xosombWorker,
    );
  } catch (error) {
    const failures: unknown[] = [];
    for (const resource of [audit, ledger]) {
      try {
        resource?.close();
      } catch (closeError) {
        failures.push(closeError);
      }
    }
    try {
      coordinatorHost.close();
    } catch (closeError) {
      failures.push(closeError);
    }
    if (failures.length > 0) {
      throw new AggregateError(
        [error, ...failures],
        "Lottery Evidence Capture production host startup failed and cleanup was incomplete",
        { cause: error },
      );
    }
    throw error;
  }
}

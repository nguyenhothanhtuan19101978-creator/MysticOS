import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import {
  createRegionalP3ProductionAdapter,
  type RegionalP3ProductionAdapterConfiguration,
} from "./RegionalP3ProductionAdapter";
import type { P3MeasurementAdapter } from "./P3MeasurementAdapterContract";

export type P3MeasurementStage = "p3_measurement";

export interface P3MeasurementAdapterDescriptor {
  readonly adapterId: string;
  readonly adapterVersion: string;
  readonly stage: P3MeasurementStage;
  readonly implementationHash: string;
  readonly sourceRevision: string;
}

export interface P3MeasurementAdapterRequest {
  readonly adapterId: string;
  readonly adapterVersion: string;
  readonly stage: P3MeasurementStage;
}

export interface P3SourceBoundExecutorAttestation {
  readonly adapterId: string;
  readonly adapterVersion: string;
  readonly stage: P3MeasurementStage;
  readonly implementationHash: string;
  readonly entrypointId: "regional-p3-consensus-verified-v1";
}

const SOURCE_BOUND_ENTRYPOINT = "regional-p3-consensus-verified-v1" as const;
const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/i;

type P3MeasurementExecutor = P3MeasurementAdapter["run"];

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(field + " must be a non-empty string.");
  }
}

function validateDescriptor(
  value: P3MeasurementAdapterDescriptor,
): P3MeasurementAdapterDescriptor {
  requireText(value?.adapterId, "adapterId");
  requireText(value?.adapterVersion, "adapterVersion");
  requireText(value?.stage, "stage");
  requireText(value?.sourceRevision, "sourceRevision");
  if (value.stage !== "p3_measurement") {
    throw new Error("Unsupported P3 measurement stage.");
  }
  if (
    typeof value.implementationHash !== "string" ||
    !HASH_PATTERN.test(value.implementationHash)
  ) {
    throw new Error("P3 implementationHash must be a SHA-256 digest.");
  }
  return Object.freeze({
    adapterId: value.adapterId,
    adapterVersion: value.adapterVersion,
    stage: value.stage,
    implementationHash: value.implementationHash.toLowerCase(),
    sourceRevision: value.sourceRevision,
  });
}

function registryKey(
  value: Pick<
    P3MeasurementAdapterDescriptor,
    "adapterId" | "adapterVersion" | "stage"
  >,
): string {
  return JSON.stringify([value.adapterId, value.adapterVersion, value.stage]);
}

/**
 * Declarative evidence that registration used the reviewed regional production
 * factory. It is not a cryptographic proof of the deployed executable bytes.
 */
function createSourceBoundAttestation(
  descriptor: P3MeasurementAdapterDescriptor,
): P3SourceBoundExecutorAttestation {
  return Object.freeze({
    adapterId: descriptor.adapterId,
    adapterVersion: descriptor.adapterVersion,
    stage: descriptor.stage,
    implementationHash: descriptor.implementationHash,
    entrypointId: SOURCE_BOUND_ENTRYPOINT,
  });
}

/**
 * Immutable-by-interface P3 registry. Generic test executors can be registered,
 * but only the regional production-factory path is marked source-bound.
 */
export class P3MeasurementAdapterRegistry {
  private readonly entries = new Map<string, P3MeasurementAdapterDescriptor>();
  private readonly executors = new Map<string, P3MeasurementExecutor>();
  private readonly sourceBoundExecutors = new Map<
    string,
    P3SourceBoundExecutorAttestation
  >();

  register(descriptor: P3MeasurementAdapterDescriptor): void {
    const entry = validateDescriptor(descriptor);
    const key = registryKey(entry);
    if (this.entries.has(key)) {
      throw new Error(
        "P3 adapter identity is already registered and cannot be replaced.",
      );
    }
    this.entries.set(key, entry);
  }

  resolve(
    request: P3MeasurementAdapterRequest,
  ): P3MeasurementAdapterDescriptor {
    requireText(request?.adapterId, "adapterId");
    requireText(request?.adapterVersion, "adapterVersion");
    if (request.stage !== "p3_measurement") {
      throw new Error("Unsupported P3 measurement stage.");
    }
    const entry = this.entries.get(registryKey(request));
    if (!entry) {
      throw new Error(
        "P3 measurement adapter is not registered for the requested identity/version/stage.",
      );
    }
    return entry;
  }

  registerExecutor(
    request: P3MeasurementAdapterRequest,
    executor: P3MeasurementExecutor,
  ): void {
    const descriptor = this.resolve(request);
    const key = registryKey(descriptor);
    if (this.executors.has(key)) {
      throw new Error(
        "P3 adapter executor is already registered and cannot be replaced.",
      );
    }
    if (typeof executor !== "function") {
      throw new Error("P3 adapter executor must be a function.");
    }
    this.executors.set(key, executor);
  }

  /**
   * Production registration creates the executor internally from the
   * consensus-verifying regional implementation. It never accepts a caller
   * callback as the source-bound production executor.
   */
  registerRegionalProductionAdapter(
    descriptor: P3MeasurementAdapterDescriptor,
    configuration: RegionalP3ProductionAdapterConfiguration,
  ): void {
    const entry = validateDescriptor(descriptor);
    if (
      entry.adapterId !== configuration.adapterId ||
      entry.adapterVersion !== configuration.adapterVersion
    ) {
      throw new Error(
        "P3 descriptor identity/version must match the regional production adapter configuration.",
      );
    }

    const adapter = createRegionalP3ProductionAdapter(configuration);
    const key = registryKey(entry);
    if (this.entries.has(key)) {
      throw new Error(
        "P3 adapter identity is already registered and cannot be replaced.",
      );
    }

    this.entries.set(key, entry);
    this.executors.set(key, adapter.run);
    this.sourceBoundExecutors.set(
      key,
      createSourceBoundAttestation(entry),
    );
  }

  resolveExecutor(
    request: P3MeasurementAdapterRequest,
  ): P3MeasurementExecutor {
    const descriptor = this.resolve(request);
    const executor = this.executors.get(registryKey(descriptor));
    if (!executor) {
      throw new Error(
        "P3 measurement adapter has no executable handler registered for " +
          descriptor.adapterId +
          ".",
      );
    }
    return executor;
  }

  resolveExecutorForStage(): {
    readonly descriptor: P3MeasurementAdapterDescriptor;
    readonly execute: P3MeasurementExecutor;
  } {
    const matches = this.list();
    if (matches.length !== 1) {
      throw new Error(
        "P3 runtime requires exactly one registered measurement adapter.",
      );
    }
    const descriptor = matches[0];
    if (!descriptor) {
      throw new Error("P3 measurement adapter registry is empty.");
    }
    const request: P3MeasurementAdapterRequest = {
      adapterId: descriptor.adapterId,
      adapterVersion: descriptor.adapterVersion,
      stage: descriptor.stage,
    };
    return Object.freeze({
      descriptor,
      execute: this.resolveExecutor(request),
    });
  }

  assertRegionalProductionExecutor(): void {
    const matches = this.list();
    if (matches.length !== 1) {
      throw new Error(
        "Production P3 registry requires exactly one measurement adapter.",
      );
    }
    const descriptor = matches[0];
    if (!descriptor) {
      throw new Error("P3 measurement adapter registry is empty.");
    }
    const key = registryKey(descriptor);
    if (
      !this.executors.has(key) ||
      !this.sourceBoundExecutors.has(key)
    ) {
      throw new Error(
        "Production P3 adapter must be registered through registerRegionalProductionAdapter.",
      );
    }
  }

  isSourceBoundExecutor(request: P3MeasurementAdapterRequest): boolean {
    const descriptor = this.resolve(request);
    return this.sourceBoundExecutors.has(registryKey(descriptor));
  }

  sourceBoundAttestation(
    request: P3MeasurementAdapterRequest,
  ): P3SourceBoundExecutorAttestation | undefined {
    const descriptor = this.resolve(request);
    return this.sourceBoundExecutors.get(registryKey(descriptor));
  }

  list(): readonly P3MeasurementAdapterDescriptor[] {
    return Object.freeze(
      [...this.entries.values()].sort(
        (left, right) =>
          left.adapterId.localeCompare(right.adapterId) ||
          left.adapterVersion.localeCompare(right.adapterVersion) ||
          left.stage.localeCompare(right.stage),
      ),
    );
  }

  async manifestHash(): Promise<string> {
    return hashExperimentSnapshotPayload(this.list());
  }
}

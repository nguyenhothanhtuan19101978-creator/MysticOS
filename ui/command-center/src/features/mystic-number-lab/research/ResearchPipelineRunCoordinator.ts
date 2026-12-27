import {
  validateExperimentRunRecord,
  type ExperimentRunRecord,
} from "./ExperimentRunContracts";
import {
  hashExperimentSnapshotPayload,
  type ExperimentSnapshotStore,
} from "./ImmutableSnapshotStore";
import {
  type ExperimentRunStore,
  type ExperimentRunClaim,
} from "./ExperimentRunStore";
import {
  ResearchPipelineRunService,
  type ResearchPipelineRunExecution,
  type ResearchPipelineRunInput,
  type ResearchPipelineRunServiceOptions,
} from "./ResearchPipelineRunService";
import {
  REQUIRED_PIPELINE_ADAPTER_ROLES,
  verifyDeterministicPipelineProvenance,
} from "./DeterministicResearch";
import type {
  ResearchPipelineAdapters,
  ResearchPipelineDataset,
} from "./ResearchPipelineOrchestrator";
import type { P4ValidationAdapterRegistry } from "./P4ValidationAdapterRegistry";
import type { P3MeasurementAdapterRegistry } from "./P3MeasurementAdapterRegistry";
import { verifyP3MeasurementRunBinding } from "./P3MeasurementRunBinding";
import { verifyP4ValidationRunBinding } from "./P4ValidationRunBinding";
import { buildP4CanonicalSourceProjection } from "./P4SourceProjection";
import { createP4SourceSequenceExecution } from "./P4SourceSequenceExecution";

export interface ResearchPipelineRunCoordinatorOptions {
  readonly now?: () => Date;
  readonly leaseMilliseconds?: number;
  readonly createLeaseToken?: () => string;
  readonly serviceOptions?: Omit<
    ResearchPipelineRunServiceOptions,
    "now" | "onRunUpdate"
  >;
  /** Production P3 runs replace caller callbacks with this source-bound executor. */
  readonly p3MeasurementRegistry?: P3MeasurementAdapterRegistry;
  /** P4 stage executors bind to their entries in the complete pipeline manifest. */
  readonly p4ValidationRegistry?: P4ValidationAdapterRegistry;
}

export class RunIdempotencyConflictError extends Error {
  constructor(runId: string) {
    super(`runId "${runId}" was already reserved for a different request.`);
    this.name = "RunIdempotencyConflictError";
  }
}

export class RunAlreadyInProgressError extends Error {
  constructor(runId: string) {
    super(`runId "${runId}" is currently leased by another worker.`);
    this.name = "RunAlreadyInProgressError";
  }
}

function defaultLeaseToken(): string {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  throw new Error(
    "A cryptographically secure lease-token factory is required in this runtime.",
  );
}

/**
 * Claims a runId before execution, fences all lifecycle writes with a lease
 * token, and returns terminal records without re-executing completed work.
 * Durable multi-worker safety depends on a transactional ExperimentRunStore.
 */
async function verifyTerminalArtifactIntegrity(
  run: ExperimentRunRecord,
  snapshots: readonly import("./ImmutableSnapshotStore").ExperimentSnapshot[],
): Promise<void> {
  if (snapshots.length !== run.artifacts.length) {
    throw new Error(
      "Terminal run artifact history does not match its immutable snapshots.",
    );
  }
  const snapshotsById = new Map<string, (typeof snapshots)[number]>();
  for (const snapshot of snapshots) {
    if (
      snapshot.runId !== run.runId ||
      snapshotsById.has(snapshot.snapshotId)
    ) {
      throw new Error(
        "Terminal run contains an invalid or duplicate immutable snapshot.",
      );
    }
    snapshotsById.set(snapshot.snapshotId, snapshot);
  }
  const artifactIds = new Set<string>();
  for (const artifact of run.artifacts) {
    if (artifactIds.has(artifact.artifactId)) {
      throw new Error("Terminal run contains duplicate artifact references.");
    }
    artifactIds.add(artifact.artifactId);
    const snapshot = snapshotsById.get(artifact.artifactId);
    if (
      !snapshot ||
      snapshot.contentHash.toLowerCase() !== artifact.contentHash.toLowerCase()
    ) {
      throw new Error(
        "Terminal run artifact reference does not match its immutable snapshot.",
      );
    }
    const actualHash = await hashExperimentSnapshotPayload(snapshot.payload);
    if (actualHash !== snapshot.contentHash.toLowerCase()) {
      throw new Error(
        "Terminal run contains a snapshot whose payload hash is invalid.",
      );
    }
  }
  if (
    artifactIds.size !== snapshotsById.size ||
    [...snapshotsById.keys()].some((snapshotId) => !artifactIds.has(snapshotId))
  ) {
    throw new Error(
      "Terminal run artifact references are not a one-to-one match with immutable snapshots.",
    );
  }
}

type P4PipelineStageCallbackMap = {
  readonly p4_null_validation: ResearchPipelineAdapters["runNullValidation"];
  readonly p4_walk_forward_validation: ResearchPipelineAdapters["runWalkForwardValidation"];
  readonly p4_conformal_validation: ResearchPipelineAdapters["runConformalValidation"];
};

function bindP4StageExecutor<
  TStage extends
    | "p4_null_validation"
    | "p4_walk_forward_validation"
    | "p4_conformal_validation",
>(
  stage: TStage,
  executor: import("./P4ValidationAdapterRegistry").P4ValidationStageExecutorMap[TStage],
): P4PipelineStageCallbackMap[TStage] {
  type Executor =
    import("./P4ValidationAdapterRegistry").P4ValidationStageExecutorMap[TStage];
  type Callback = P4PipelineStageCallbackMap[TStage];
  return (async (...args: Parameters<Callback>) => {
    const sourceDataset = args[0] as ResearchPipelineDataset;
    const sourceContext =
      args[1] as import("./ResearchPipelineOrchestrator").ResearchPipelineContext;
    const expectedSourceProjection = buildP4CanonicalSourceProjection(
      sourceDataset,
      sourceContext,
    );
    const expectedSourceProjectionHash = await hashExperimentSnapshotPayload(
      expectedSourceProjection,
    );
    const invokeExecutor = executor as unknown as (
      ...input: unknown[]
    ) => ReturnType<Executor>;
    const createSourceSequenceExecution = (
      selection: import("./P4SourceSequenceExecution").P4SourceSequenceSelection,
    ) =>
      createP4SourceSequenceExecution({
        stage,
        projection: expectedSourceProjection,
        selection,
      });
    const evidence = await invokeExecutor(
      ...args,
      expectedSourceProjection,
      createSourceSequenceExecution,
    );
    const datasetContentHash = (
      args[0] as { readonly contentHash?: unknown } | undefined
    )?.contentHash;
    const actualContextHash = await hashExperimentSnapshotPayload(args[1]);
    const artifact = evidence?.artifact as {
      schemaVersion?: unknown;
      stage?: unknown;
      inputHash?: unknown;
      input?: unknown;
      resultHash?: unknown;
      preregistration?: {
        id?: unknown;
        version?: unknown;
        configurationHash?: unknown;
        datasetContentHash?: unknown;
        contextHash?: unknown;
        sourceSequenceSelection?: {
          stationId?: unknown;
          tierId?: unknown;
          withinDrawPosition?: unknown;
        };
      };
      result?: unknown;
    } | null;
    const hashPattern = /^sha256:[a-f0-9]{64}$/i;
    if (
      !artifact ||
      artifact.schemaVersion !== 1 ||
      artifact.stage !== stage ||
      !hashPattern.test(String(artifact.inputHash ?? "")) ||
      !artifact.input ||
      typeof artifact.input !== "object" ||
      Array.isArray(artifact.input) ||
      !hashPattern.test(String(artifact.resultHash ?? "")) ||
      !artifact.preregistration ||
      typeof artifact.preregistration.id !== "string" ||
      artifact.preregistration.id.trim().length === 0 ||
      typeof artifact.preregistration.version !== "string" ||
      artifact.preregistration.version.trim().length === 0 ||
      !hashPattern.test(
        String(artifact.preregistration.configurationHash ?? ""),
      ) ||
      !hashPattern.test(
        String(artifact.preregistration.datasetContentHash ?? ""),
      ) ||
      String(artifact.preregistration.datasetContentHash).toLowerCase() !==
        String(datasetContentHash ?? "").toLowerCase() ||
      !hashPattern.test(String(artifact.preregistration.contextHash ?? "")) ||
      String(artifact.preregistration.contextHash).toLowerCase() !==
        actualContextHash.toLowerCase()
    ) {
      throw new Error(
        "Registered P4 executor must return a complete, stage-matched P4 validation artifact.",
      );
    }
    const actualInput = artifact.input as {
      readonly datasetContentHash?: unknown;
      readonly contextHash?: unknown;
      readonly sourceProjection?: unknown;
      readonly sourceProjectionHash?: unknown;
      readonly sourceSequenceSelection?: unknown;
      readonly sourceProjectionConsumption?: unknown;
      readonly observations?: unknown;
    };
    const actualInputHash = await hashExperimentSnapshotPayload(artifact.input);
    const actualSourceProjectionHash = actualInput.sourceProjection
      ? await hashExperimentSnapshotPayload(actualInput.sourceProjection)
      : "";
    if (
      actualInputHash.toLowerCase() !==
        String(artifact.inputHash).toLowerCase() ||
      String(actualInput.datasetContentHash ?? "").toLowerCase() !==
        String(datasetContentHash ?? "").toLowerCase() ||
      String(actualInput.contextHash ?? "").toLowerCase() !==
        actualContextHash.toLowerCase()
    ) {
      throw new Error(
        "Registered P4 executor inputHash or input dataset/context identity does not match its execution payload.",
      );
    }
    if (
      actualSourceProjectionHash.toLowerCase() !==
        expectedSourceProjectionHash.toLowerCase() ||
      String(actualInput.sourceProjectionHash ?? "").toLowerCase() !==
        expectedSourceProjectionHash.toLowerCase()
    ) {
      throw new Error(
        "Registered P4 executor input must retain the exact canonical tier-position source projection and its digest.",
      );
    }
    const selectionCandidate = actualInput.sourceSequenceSelection;
    const isValidSelection = (
      value: unknown,
    ): value is import("./P4SourceSequenceExecution").P4SourceSequenceSelection => {
      if (!value || typeof value !== "object" || Array.isArray(value))
        return false;
      const candidate = value as Record<string, unknown>;
      return (
        typeof candidate.stationId === "string" &&
        candidate.stationId.trim().length > 0 &&
        typeof candidate.tierId === "string" &&
        candidate.tierId.trim().length > 0 &&
        Number.isSafeInteger(candidate.withinDrawPosition) &&
        (candidate.withinDrawPosition as number) >= 0
      );
    };
    const selection = isValidSelection(selectionCandidate)
      ? selectionCandidate
      : undefined;
    const preregisteredSelectionCandidate =
      artifact.preregistration.sourceSequenceSelection;
    const preregisteredSelection = isValidSelection(
      preregisteredSelectionCandidate,
    )
      ? preregisteredSelectionCandidate
      : undefined;
    const selectionMatchesPreregistration =
      Boolean(selection && preregisteredSelection) &&
      preregisteredSelection?.stationId === selection?.stationId &&
      preregisteredSelection?.tierId === selection?.tierId &&
      preregisteredSelection?.withinDrawPosition ===
        selection?.withinDrawPosition;
    const selectedSequence = expectedSourceProjection.sequences.find(
      (sequence) =>
        sequence.stationId === selection?.stationId &&
        sequence.tierId === selection?.tierId &&
        sequence.withinDrawPosition === selection?.withinDrawPosition,
    );
    const expectedExecution =
      selectionMatchesPreregistration && selectedSequence && selection
        ? await createSourceSequenceExecution(selection)
        : null;
    const consumption = actualInput.sourceProjectionConsumption as
      | {
          readonly schemaVersion?: unknown;
          readonly mappingId?: unknown;
          readonly sourceObservationHash?: unknown;
          readonly sourceSequenceHash?: unknown;
          readonly observationsHash?: unknown;
          readonly executionContractHash?: unknown;
        }
      | undefined;
    const actualObservationsHash =
      actualInput.observations === undefined
        ? ""
        : await hashExperimentSnapshotPayload(actualInput.observations);
    if (
      !selectionMatchesPreregistration ||
      !selectedSequence ||
      !expectedExecution ||
      !Array.isArray(actualInput.observations) ||
      actualObservationsHash.toLowerCase() !==
        expectedExecution.observationsHash.toLowerCase() ||
      consumption?.schemaVersion !== expectedExecution.schemaVersion ||
      consumption.mappingId !== expectedExecution.mappingId ||
      String(consumption.sourceObservationHash ?? "").toLowerCase() !==
        actualObservationsHash.toLowerCase() ||
      String(consumption.sourceSequenceHash ?? "").toLowerCase() !==
        expectedExecution.sourceSequenceHash.toLowerCase() ||
      String(consumption.observationsHash ?? "").toLowerCase() !==
        expectedExecution.observationsHash.toLowerCase() ||
      String(consumption.executionContractHash ?? "").toLowerCase() !==
        expectedExecution.executionContractHash.toLowerCase()
    ) {
      throw new Error(
        "Registered P4 executor must retain the canonical source-sequence execution receipt and exact mapped observations.",
      );
    }
    const actualResultHash = await hashExperimentSnapshotPayload(
      artifact.result,
    );
    if (
      actualResultHash.toLowerCase() !==
      String(artifact.resultHash).toLowerCase()
    ) {
      throw new Error(
        "Registered P4 executor resultHash does not match its result payload.",
      );
    }
    return evidence;
  }) as Callback;
}

export class ResearchPipelineRunCoordinator {
  private readonly runStore: ExperimentRunStore;
  private readonly snapshotStore: ExperimentSnapshotStore;
  private readonly options: ResearchPipelineRunCoordinatorOptions;

  constructor(
    runStore: ExperimentRunStore,
    snapshotStore: ExperimentSnapshotStore,
    options: ResearchPipelineRunCoordinatorOptions = {},
  ) {
    this.runStore = runStore;
    this.snapshotStore = snapshotStore;
    this.options = options;
  }

  async execute(
    input: ResearchPipelineRunInput,
    dataset: ResearchPipelineDataset,
    adapters: ResearchPipelineAdapters,
  ): Promise<ResearchPipelineRunExecution> {
    const now = this.options.now ?? (() => new Date());
    const leaseMilliseconds = this.options.leaseMilliseconds ?? 15 * 60 * 1000;
    const queued = validateExperimentRunRecord({
      ...input,
      status: "queued",
      artifacts: [],
    });
    if (
      queued.dataset.contentHash.toLowerCase() !==
      dataset.contentHash.toLowerCase()
    ) {
      throw new Error(
        "Experiment run dataset hash does not match the pipeline dataset.",
      );
    }
    const p3RegistryBinding = this.options.p3MeasurementRegistry
      ? await verifyP3MeasurementRunBinding(
          queued.configuration,
          this.options.p3MeasurementRegistry,
        )
      : null;
    const p4RegistryBinding = this.options.p4ValidationRegistry
      ? await verifyP4ValidationRunBinding(
          queued.configuration,
          this.options.p4ValidationRegistry,
        )
      : null;
    let executionAdapters = adapters;
    if (this.options.p3MeasurementRegistry && p3RegistryBinding) {
      executionAdapters = {
        ...executionAdapters,
        runP3Measurements:
          this.options.p3MeasurementRegistry.resolveExecutorForStage().execute,
      };
    }
    if (this.options.p4ValidationRegistry && p4RegistryBinding) {
      const registry = this.options.p4ValidationRegistry;
      const nullExecutor =
        registry.resolveExecutorForStage("p4_null_validation").execute;
      const walkForwardExecutor = registry.resolveExecutorForStage(
        "p4_walk_forward_validation",
      ).execute;
      const conformalExecutor = registry.resolveExecutorForStage(
        "p4_conformal_validation",
      ).execute;
      executionAdapters = {
        ...executionAdapters,
        runNullValidation: bindP4StageExecutor(
          "p4_null_validation",
          nullExecutor,
        ),
        runWalkForwardValidation: bindP4StageExecutor(
          "p4_walk_forward_validation",
          walkForwardExecutor,
        ),
        runConformalValidation: bindP4StageExecutor(
          "p4_conformal_validation",
          conformalExecutor,
        ),
      };
    }
    const deterministicProvenance =
      queued.configuration.deterministicProvenance;
    if (deterministicProvenance) {
      if (!queued.configuration.pipelineVersion) {
        throw new Error(
          "Deterministic pipeline provenance requires a pipeline version.",
        );
      }
      await verifyDeterministicPipelineProvenance({
        pipelineVersion: queued.configuration.pipelineVersion,
        datasetConsensusHash: dataset.contentHash,
        provenance: deterministicProvenance,
      });
      const roles = new Set(
        deterministicProvenance.adapters.map((adapter) => adapter.roleId),
      );
      const adapterIds = new Set(
        deterministicProvenance.adapters.map((adapter) => adapter.adapterId),
      );
      if (
        REQUIRED_PIPELINE_ADAPTER_ROLES.some((role) => !roles.has(role)) ||
        roles.size !== REQUIRED_PIPELINE_ADAPTER_ROLES.length ||
        REQUIRED_PIPELINE_ADAPTER_ROLES.some((role) => !adapterIds.has(role)) ||
        adapterIds.size !== REQUIRED_PIPELINE_ADAPTER_ROLES.length ||
        deterministicProvenance.adapters.some(
          (adapter) => adapter.adapterId !== adapter.roleId,
        )
      ) {
        throw new Error(
          "Deterministic provenance must bind each of the five pipeline adapter roles exactly once.",
        );
      }
      if (queued.configuration.adapters) {
        const manifestById = new Map(
          queued.configuration.adapters.map(
            (adapter) => [adapter.adapterId, adapter] as const,
          ),
        );
        for (const provenance of deterministicProvenance.adapters) {
          const manifestEntry = manifestById.get(provenance.adapterId);
          if (
            !manifestEntry ||
            manifestEntry.implementationHash.toLowerCase() !==
              provenance.implementationHash.toLowerCase()
          ) {
            throw new Error(
              "Deterministic provenance implementation hash must match the adapter manifest for " +
                provenance.adapterId +
                ".",
            );
          }
        }
      }
    }
    // Keep the role-keyed pipeline hash explicit in the reservation fingerprint.
    // The full queued record is also hashed, so changing any provenance detail conflicts.
    // Preserve the established fingerprint for runs that do not opt into
    // deterministic provenance or P4 registry binding. This keeps recovery
    // compatible with reservations written by earlier coordinator versions.
    const hasRegistryBinding = Boolean(p3RegistryBinding || p4RegistryBinding);
    const requestHash = hasRegistryBinding
      ? await hashExperimentSnapshotPayload({
          run: queued,
          ...(deterministicProvenance
            ? {
                pipelineRequestHash:
                  deterministicProvenance.pipelineRequestHash,
              }
            : {}),
          ...(p3RegistryBinding ? { p3RegistryBinding } : {}),
          ...(p4RegistryBinding ? { p4RegistryBinding } : {}),
        })
      : deterministicProvenance
        ? await hashExperimentSnapshotPayload({
            run: queued,
            pipelineRequestHash: deterministicProvenance.pipelineRequestHash,
          })
        : await hashExperimentSnapshotPayload(queued);
    const tokenFactory = this.options.createLeaseToken ?? defaultLeaseToken;
    const claim: ExperimentRunClaim = await this.runStore.claim({
      run: queued,
      requestHash,
      now: now().toISOString(),
      leaseMilliseconds,
      token: tokenFactory(),
    });

    if (claim.kind === "conflict")
      throw new RunIdempotencyConflictError(queued.runId);
    if (claim.kind === "busy")
      throw new RunAlreadyInProgressError(queued.runId);
    if (claim.kind === "terminal") {
      const snapshots = await this.snapshotStore.listByRun(queued.runId);
      await verifyTerminalArtifactIntegrity(claim.run, snapshots);
      return {
        run: claim.run,
        pipeline: null,
        snapshots,
        error: null,
      };
    }

    const service = new ResearchPipelineRunService(this.snapshotStore, {
      ...this.options.serviceOptions,
      now,
      initialRun: claim.run,
      onRunUpdate: async (run: ExperimentRunRecord) => {
        await this.runStore.save({
          run,
          token: claim.token,
          now: now().toISOString(),
          leaseMilliseconds,
        });
      },
      beforeSnapshot: async () => {
        const timestamp = now().toISOString();
        await this.runStore.renew({
          runId: queued.runId,
          token: claim.token,
          now: timestamp,
          leaseMilliseconds,
        });
        return {
          runId: queued.runId,
          leaseToken: claim.token,
          now: timestamp,
        };
      },
    });

    return service.execute(input, dataset, executionAdapters);
  }
}

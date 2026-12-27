import {
  IndexedDbExperimentPersistence,
  IndexedDbExperimentRunStore,
  type ExperimentRunHistoryCursor,
  type ExperimentRunHistoryPage,
  type IndexedDbExperimentPersistenceOptions,
} from "./IndexedDbExperimentPersistence";
import {
  ResearchPipelineRunCoordinator,
  type ResearchPipelineRunCoordinatorOptions,
} from "./ResearchPipelineRunCoordinator";
import type { ExperimentRunRecord } from "./ExperimentRunContracts";
import type { P4ValidationAdapterRegistry } from "./P4ValidationAdapterRegistry";
import type { P3MeasurementAdapterRegistry } from "./P3MeasurementAdapterRegistry";
import {
  hashExperimentSnapshotPayload,
  type ExperimentSnapshot,
} from "./ImmutableSnapshotStore";
import {
  REQUIRED_PIPELINE_ADAPTER_ROLES,
  verifyDeterministicPipelineProvenance,
} from "./DeterministicResearch";
import type {
  ResearchPipelineRunExecution,
  ResearchPipelineRunInput,
} from "./ResearchPipelineRunService";
import type {
  ResearchPipelineAdapters,
  ResearchPipelineDataset,
} from "./ResearchPipelineOrchestrator";

export interface MysticNumberLabResearchRuntimeOptions {
  /** Production is the default; Local/Dev skips release provenance requirements only. */
  readonly executionMode?: "production" | "local-dev";
  readonly persistence?: IndexedDbExperimentPersistenceOptions;
  readonly coordinator?: ResearchPipelineRunCoordinatorOptions;
  /** Source-bound regional P3 executor; required only when Production executes a run. */
  readonly p3MeasurementRegistry?: P3MeasurementAdapterRegistry;
  /** First-class binding for preregistered P4 stage implementations. */
  readonly p4ValidationRegistry?: P4ValidationAdapterRegistry;
}

const REQUIRED_P4_VALIDATION_STAGES = [
  "p4_null_validation",
  "p4_walk_forward_validation",
  "p4_conformal_validation",
] as const;

function assertCompleteP4ValidationRegistry(
  registry: P4ValidationAdapterRegistry,
): void {
  const descriptors = registry.list();
  const stageCounts = new Map<string, number>();
  for (const descriptor of descriptors) {
    stageCounts.set(
      descriptor.stage,
      (stageCounts.get(descriptor.stage) ?? 0) + 1,
    );
  }
  if (
    descriptors.length !== REQUIRED_P4_VALIDATION_STAGES.length ||
    REQUIRED_P4_VALIDATION_STAGES.some((stage) => stageCounts.get(stage) !== 1)
  ) {
    throw new Error(
      "Production P4 registry must contain exactly one adapter for each null, walk-forward and conformal validation stage.",
    );
  }
  for (const stage of REQUIRED_P4_VALIDATION_STAGES) {
    registry.assertSourceBoundExecutorForStage(stage);
  }
}

/**
 * Explicit browser execution boundary for Mystic Number Lab research runs.
 *
 * Construction is side-effect free: IndexedDB is opened lazily by the first
 * operation. The host application owns this runtime's lifecycle and must call
 * close() when its owning session is permanently torn down.
 */
export class MysticNumberLabResearchRuntime {
  private readonly snapshots: IndexedDbExperimentPersistence;
  private readonly runs: IndexedDbExperimentRunStore;
  private readonly coordinator: ResearchPipelineRunCoordinator;
  private readonly executionMode: "production" | "local-dev";
  private readonly p3MeasurementRegistry:
    P3MeasurementAdapterRegistry | undefined;
  private closed = false;
  private activeExecutions = 0;

  constructor(options: MysticNumberLabResearchRuntimeOptions = {}) {
    this.executionMode = options.executionMode ?? "production";
    if (this.executionMode === "local-dev" && !import.meta.env.DEV) {
      throw new Error(
        "Local/Dev research execution mode is available only in Vite development builds.",
      );
    }
    const coordinatorP4Registry = options.coordinator?.p4ValidationRegistry;
    if (
      options.p4ValidationRegistry &&
      coordinatorP4Registry &&
      options.p4ValidationRegistry !== coordinatorP4Registry
    ) {
      throw new Error(
        "Mystic Number Lab runtime and coordinator must use the same P4 validation registry instance.",
      );
    }
    const p4ValidationRegistry =
      options.p4ValidationRegistry ?? coordinatorP4Registry;
    if (p4ValidationRegistry)
      assertCompleteP4ValidationRegistry(p4ValidationRegistry);

    const coordinatorP3Registry = options.coordinator?.p3MeasurementRegistry;
    if (
      options.p3MeasurementRegistry &&
      coordinatorP3Registry &&
      options.p3MeasurementRegistry !== coordinatorP3Registry
    ) {
      throw new Error(
        "Mystic Number Lab runtime and coordinator must use the same P3 measurement registry instance.",
      );
    }
    this.p3MeasurementRegistry =
      options.p3MeasurementRegistry ?? coordinatorP3Registry;
    const coordinatorOptions =
      p4ValidationRegistry || this.p3MeasurementRegistry
        ? {
            ...options.coordinator,
            ...(p4ValidationRegistry ? { p4ValidationRegistry } : {}),
            ...(this.p3MeasurementRegistry
              ? { p3MeasurementRegistry: this.p3MeasurementRegistry }
              : {}),
          }
        : options.coordinator;
    this.snapshots = new IndexedDbExperimentPersistence(options.persistence);
    this.runs = new IndexedDbExperimentRunStore(options.persistence);
    this.coordinator = new ResearchPipelineRunCoordinator(
      this.runs,
      this.snapshots,
      coordinatorOptions,
    );
  }

  async execute(
    input: ResearchPipelineRunInput,
    dataset: ResearchPipelineDataset,
    adapters: ResearchPipelineAdapters,
  ): Promise<ResearchPipelineRunExecution> {
    this.assertOpen();
    // Reserve the execution synchronously before the first await so close()
    // cannot race the async manifest digest or coordinator claim.
    this.activeExecutions += 1;
    try {
      if (this.executionMode === "production") {
        const {
          pipelineVersion,
          adapterManifestHash,
          adapters: adapterManifest,
          deterministicProvenance,
        } = input.configuration;
        if (
          !pipelineVersion?.trim() ||
          !adapterManifestHash ||
          !adapterManifest?.length ||
          !deterministicProvenance
        ) {
          throw new Error(
            "Production research runs require pipelineVersion, a complete adapter provenance manifest, and deterministic per-role provenance.",
          );
        }
        const verifiedManifestHash =
          await hashExperimentSnapshotPayload(adapterManifest);
        if (verifiedManifestHash !== adapterManifestHash.toLowerCase()) {
          throw new Error(
            "Adapter provenance manifest hash does not match the experiment run request.",
          );
        }
        const requiredAdapters = REQUIRED_PIPELINE_ADAPTER_ROLES;
        const suppliedAdapters = new Set(
          adapterManifest.map((adapter) => adapter.adapterId),
        );
        if (
          requiredAdapters.some(
            (adapterId) => !suppliedAdapters.has(adapterId),
          ) ||
          suppliedAdapters.size !== requiredAdapters.length
        ) {
          throw new Error(
            "Adapter provenance manifest must identify each of the five pipeline adapters exactly once.",
          );
        }
        const verifiedDeterministicProvenance =
          await verifyDeterministicPipelineProvenance({
            pipelineVersion,
            datasetConsensusHash: dataset.contentHash,
            provenance: deterministicProvenance,
          });
        const deterministicRoles = new Set(
          verifiedDeterministicProvenance.adapters.map(
            (adapter) => adapter.roleId,
          ),
        );
        if (
          requiredAdapters.some((roleId) => !deterministicRoles.has(roleId)) ||
          deterministicRoles.size !== requiredAdapters.length
        ) {
          throw new Error(
            "Deterministic provenance must identify each of the five pipeline adapter roles exactly once.",
          );
        }
        const deterministicAdapterIds = new Set(
          verifiedDeterministicProvenance.adapters.map(
            (adapter) => adapter.adapterId,
          ),
        );
        if (
          requiredAdapters.some(
            (adapterId) => !deterministicAdapterIds.has(adapterId),
          ) ||
          deterministicAdapterIds.size !== requiredAdapters.length ||
          verifiedDeterministicProvenance.adapters.some(
            (adapter) => adapter.adapterId !== adapter.roleId,
          )
        ) {
          throw new Error(
            "Each deterministic adapter identity must match its exact pipeline role and manifest entry.",
          );
        }
        const manifestById = new Map(
          adapterManifest.map(
            (adapter) => [adapter.adapterId, adapter] as const,
          ),
        );
        for (const provenance of verifiedDeterministicProvenance.adapters) {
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
      if (this.executionMode === "production") {
        if (!this.p3MeasurementRegistry) {
          throw new Error(
            "Production research runs require a source-bound P3 measurement registry.",
          );
        }
        this.p3MeasurementRegistry.assertRegionalProductionExecutor();
      }
      return await this.coordinator.execute(input, dataset, adapters);
    } finally {
      this.activeExecutions -= 1;
    }
  }

  async getRun(runId: string): Promise<ExperimentRunRecord | undefined> {
    this.assertOpen();
    return this.runs.get(runId);
  }

  async listRuns(
    options: { readonly limit?: number; readonly offset?: number } = {},
  ): Promise<readonly ExperimentRunRecord[]> {
    this.assertOpen();
    return this.snapshots.listRuns(options);
  }

  async listRunsPage(
    options: {
      readonly limit?: number;
      readonly after?: ExperimentRunHistoryCursor;
    } = {},
  ): Promise<ExperimentRunHistoryPage> {
    this.assertOpen();
    return this.snapshots.listRunsPage(options);
  }

  async listSnapshots(runId: string): Promise<readonly ExperimentSnapshot[]> {
    this.assertOpen();
    return this.snapshots.listByRun(runId);
  }

  close(): void {
    if (this.closed) return;
    if (this.activeExecutions > 0) {
      throw new Error(
        `Cannot close Mystic Number Lab research runtime while ${this.activeExecutions} execution(s) are active. Wait for completion, then close.`,
      );
    }
    this.closed = true;
    this.runs.close();
    this.snapshots.close();
  }

  private assertOpen(): void {
    if (this.closed) {
      throw new Error("Mystic Number Lab research runtime is closed.");
    }
  }
}

/** Create an isolated runtime; callers explicitly own and close its lifecycle. */
export function createMysticNumberLabResearchRuntime(
  options: MysticNumberLabResearchRuntimeOptions = {},
): MysticNumberLabResearchRuntime {
  return new MysticNumberLabResearchRuntime(options);
}

import {
    IndexedDbExperimentPersistence,
    IndexedDbExperimentRunStore,
    type IndexedDbExperimentPersistenceOptions
} from "./IndexedDbExperimentPersistence";
import {
    ResearchPipelineRunCoordinator,
    type ResearchPipelineRunCoordinatorOptions
} from "./ResearchPipelineRunCoordinator";
import type { ExperimentRunRecord } from "./ExperimentRunContracts";
import { hashExperimentSnapshotPayload, type ExperimentSnapshot } from "./ImmutableSnapshotStore";
import type {
    ResearchPipelineRunExecution,
    ResearchPipelineRunInput
} from "./ResearchPipelineRunService";
import type {
    ResearchPipelineAdapters,
    ResearchPipelineDataset
} from "./ResearchPipelineOrchestrator";

export interface MysticNumberLabResearchRuntimeOptions {
    readonly persistence?: IndexedDbExperimentPersistenceOptions;
    readonly coordinator?: ResearchPipelineRunCoordinatorOptions;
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
    private closed = false;
    private activeExecutions = 0;

    constructor(options: MysticNumberLabResearchRuntimeOptions = {}) {
        this.snapshots = new IndexedDbExperimentPersistence(options.persistence);
        this.runs = new IndexedDbExperimentRunStore(options.persistence);
        this.coordinator = new ResearchPipelineRunCoordinator(
            this.runs,
            this.snapshots,
            options.coordinator
        );
    }

    async execute(
        input: ResearchPipelineRunInput,
        dataset: ResearchPipelineDataset,
        adapters: ResearchPipelineAdapters
    ): Promise<ResearchPipelineRunExecution> {
        this.assertOpen();
        // Reserve the execution synchronously before the first await so close()
        // cannot race the async manifest digest or coordinator claim.
        this.activeExecutions += 1;
        try {
            const { pipelineVersion, adapterManifestHash, adapters: adapterManifest } = input.configuration;
            if (!pipelineVersion?.trim() || !adapterManifestHash || !adapterManifest?.length) {
                throw new Error(
                    "Production research runs require pipelineVersion and a complete versioned adapter provenance manifest."
                );
            }
            const verifiedManifestHash = await hashExperimentSnapshotPayload(adapterManifest);
            if (verifiedManifestHash !== adapterManifestHash.toLowerCase()) {
                throw new Error("Adapter provenance manifest hash does not match the experiment run request.");
            }
            const requiredAdapters = [
                "buildContext",
                "runP3Measurements",
                "runNullValidation",
                "runWalkForwardValidation",
                "runConformalValidation"
            ];
            const suppliedAdapters = new Set(adapterManifest.map(adapter => adapter.adapterId));
            if (requiredAdapters.some(adapterId => !suppliedAdapters.has(adapterId)) ||
                suppliedAdapters.size !== requiredAdapters.length) {
                throw new Error("Adapter provenance manifest must identify each of the five pipeline adapters exactly once.");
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

    async listRuns(options: { readonly limit?: number; readonly offset?: number } = {}): Promise<readonly ExperimentRunRecord[]> {
        this.assertOpen();
        return this.snapshots.listRuns(options);
    }

    async listSnapshots(runId: string): Promise<readonly ExperimentSnapshot[]> {
        this.assertOpen();
        return this.snapshots.listByRun(runId);
    }

    close(): void {
        if (this.closed) return;
        if (this.activeExecutions > 0) {
            throw new Error(
                `Cannot close Mystic Number Lab research runtime while ${this.activeExecutions} execution(s) are active. Wait for completion, then close.`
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
    options: MysticNumberLabResearchRuntimeOptions = {}
): MysticNumberLabResearchRuntime {
    return new MysticNumberLabResearchRuntime(options);
}

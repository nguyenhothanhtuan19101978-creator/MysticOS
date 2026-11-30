import {
    validateExperimentRunRecord,
    type ExperimentArtifactReference,
    type ExperimentRunRecord
} from "./ExperimentRunContracts";
import {
    hashExperimentSnapshotPayload,
    type ExperimentSnapshot,
    type ExperimentSnapshotStore,
    type ExperimentSnapshotWriteFence
} from "./ImmutableSnapshotStore";
import { canonicalizeP3MeasurementSnapshotPayload } from "./CategoricalHMMCanonicalization";
import { validateP3MeasurementAdapterBundle } from "./P3MeasurementAdapterContract";
import {
    ResearchPipelineOrchestrator,
    validateValidationStageEvidence,
    type ResearchPipelineAdapters,
    type ResearchPipelineDataset,
    type ResearchPipelineResult,
    type P3MeasurementBundle,
    type ValidationStageEvidence
} from "./ResearchPipelineOrchestrator";

export type ResearchPipelineRunInput = Omit<
    ExperimentRunRecord,
    "status" | "startedAt" | "completedAt" | "artifacts"
> & {
    readonly status: "queued";
};

export interface ResearchPipelineRunServiceOptions {
    readonly now?: () => Date;
    readonly createSnapshotId?: (runId: string, stage: string) => string;
    readonly onRunUpdate?: (run: ExperimentRunRecord) => void | Promise<void>;
    readonly beforeSnapshot?: () => ExperimentSnapshotWriteFence | void |
        Promise<ExperimentSnapshotWriteFence | void>;
    readonly initialRun?: ExperimentRunRecord;
}

export interface ResearchPipelineRunExecution {
    readonly run: ExperimentRunRecord;
    readonly pipeline: ResearchPipelineResult | null;
    readonly snapshots: readonly ExperimentSnapshot[];
    readonly error: string | null;
}

/**
 * Bridges the P3/P4 orchestrator to the P5 run contract and append-only
 * snapshot store. It records only outputs that an adapter actually returns.
 * Artifact hashes identify canonical snapshot payloads, not external files.
 */
export class ResearchPipelineRunService {
    private readonly snapshotStore: ExperimentSnapshotStore;
    private readonly options: ResearchPipelineRunServiceOptions;

    constructor(
        snapshotStore: ExperimentSnapshotStore,
        options: ResearchPipelineRunServiceOptions = {}
    ) {
        this.snapshotStore = snapshotStore;
        this.options = options;
    }

    async execute(
        input: ResearchPipelineRunInput,
        dataset: ResearchPipelineDataset,
        adapters: ResearchPipelineAdapters
    ): Promise<ResearchPipelineRunExecution> {
        const queued = validateExperimentRunRecord({
            ...input,
            status: "queued",
            artifacts: []
        });
        if (queued.dataset.contentHash.toLowerCase() !== dataset.contentHash.toLowerCase()) {
            throw new Error("Experiment run dataset hash does not match the pipeline dataset.");
        }
        if (queued.runId.trim().length === 0) throw new Error("runId is required.");

        const initialRun = this.options.initialRun
            ? validateExperimentRunRecord(this.options.initialRun)
            : queued;
        if (initialRun.runId !== queued.runId ||
            (initialRun.status !== "queued" && initialRun.status !== "running")) {
            throw new Error("Only the matching queued or interrupted running record can be resumed.");
        }
        const resumingRunning = initialRun.status === "running";
        if (!resumingRunning) await this.options.onRunUpdate?.(queued);
        const now = this.options.now ?? (() => new Date());
        const snapshotId = this.options.createSnapshotId ??
            ((runId: string, stage: string) => `${runId}:${stage}`);
        const startedAt = initialRun.startedAt ?? now().toISOString();
        const snapshots: ExperimentSnapshot[] = [];
        const artifacts: ExperimentArtifactReference[] = [];
        const running = resumingRunning ? initialRun : validateExperimentRunRecord({
            ...queued,
            status: "running",
            startedAt,
            artifacts: []
        });

        const capture = async (
            stage: string,
            artifactStage: ExperimentArtifactReference["stage"],
            methodId: string,
            methodVersion: string,
            roleId: string,
            payload: unknown
        ): Promise<void> => {
            const deterministicProvenance = queued.configuration.deterministicProvenance;
            let snapshotPayload = stage === "p3-measurement"
                ? canonicalizeP3MeasurementSnapshotPayload(payload)
                : payload;
            if (deterministicProvenance) {
                const adapterProvenance = deterministicProvenance.adapters.find(adapter =>
                    adapter.roleId === roleId
                );
                if (!adapterProvenance) {
                    throw new Error("Missing deterministic adapter provenance for snapshot stage role: " + roleId);
                }
                if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
                    throw new Error("Research stage snapshot payload must be an object.");
                }
                snapshotPayload = {
                    ...(snapshotPayload as Record<string, unknown>),
                    deterministicProvenance: {
                        pipelineRequestHash: deterministicProvenance.pipelineRequestHash,
                        adapter: adapterProvenance
                    }
                };
            }
            const writeFence = await this.options.beforeSnapshot?.();
            const contentHash = await hashExperimentSnapshotPayload(snapshotPayload);
            const snapshot: ExperimentSnapshot = {
                snapshotId: snapshotId(queued.runId, stage),
                runId: queued.runId,
                createdAt: now().toISOString(),
                contentHash,
                payload: snapshotPayload
            };
            // Register the expected artifact before any persistence/readback
            // operation that can fail after the immutable append has committed.
            // The durable run store verifies the reference against the actual
            // snapshot before accepting a terminal transition; if no matching
            // snapshot exists, the run remains recoverable instead of terminal
            // with an orphan snapshot.
            artifacts.push({
                artifactId: snapshot.snapshotId,
                stage: artifactStage,
                methodId,
                methodVersion,
                contentHash,
                mediaType: "application/json"
            });
            try {
                if (writeFence === undefined) {
                    await this.snapshotStore.append(snapshot);
                } else {
                    await this.snapshotStore.append(snapshot, writeFence as ExperimentSnapshotWriteFence);
                }
            } catch (appendError) {
                // A retry may encounter the immutable snapshot written by an
                // earlier attempt. Accept only an exact payload-hash match.
                const existing = await this.snapshotStore.get(snapshot.snapshotId);
                if (!existing || existing.runId !== snapshot.runId ||
                    existing.contentHash.toLowerCase() !== contentHash) {
                    throw appendError;
                }
            }
            const persistedSnapshot = await this.snapshotStore.get(snapshot.snapshotId);
            if (!persistedSnapshot || persistedSnapshot.runId !== snapshot.runId ||
                persistedSnapshot.contentHash.toLowerCase() !== contentHash) {
                throw new Error("Persisted snapshot could not be verified after append.");
            }
            snapshots.push(persistedSnapshot);
        };

        const p3Method = queued.configuration.methods[0];
        const nullModel = queued.configuration.nullModels[0];
        const nullValidationMethod = nullModel
            ? { methodId: nullModel.modelId, methodVersion: nullModel.modelVersion }
            : p3Method;
        const walkForwardMethod = queued.configuration.methods[1] ?? p3Method;
        const conformalMethod = queued.configuration.methods[2] ?? p3Method;

        const instrumented: ResearchPipelineAdapters = {
            buildContext: adapters.buildContext,
            runP3Measurements: async ({ dataset: source, context, tierSeries }) => {
                const measurements: P3MeasurementBundle =
                    await adapters.runP3Measurements({ dataset: source, context, tierSeries });
                validateP3MeasurementAdapterBundle({
                    bundle: measurements,
                    dataset: source,
                    context,
                    tierSeries
                });
                await capture("p3-measurement", "p3_measurement",
                    p3Method.methodId, p3Method.methodVersion, "runP3Measurements", {
                        stage: "p3_measurement",
                        datasetId: source.datasetId,
                        datasetContentHash: source.contentHash,
                        measurements
                    });
                return measurements;
            },
            runNullValidation: async (source, context, measurements) => {
                const evidence: ValidationStageEvidence =
                    await adapters.runNullValidation(source, context, measurements);
                validateValidationStageEvidence(evidence, "Null validation", context);
                await capture("p4-null-validation", "p4_validation",
                    nullValidationMethod.methodId, nullValidationMethod.methodVersion, "runNullValidation", {
                        stage: "null_validation",
                        datasetId: source.datasetId,
                        datasetContentHash: source.contentHash,
                        evidence
                    });
                return evidence;
            },
            runWalkForwardValidation: async (source, context, measurements, nullEvidence) => {
                const evidence: ValidationStageEvidence =
                    await adapters.runWalkForwardValidation(source, context, measurements, nullEvidence);
                validateValidationStageEvidence(evidence, "Walk-forward validation", context);
                await capture("p4-walk-forward", "p4_validation",
                    walkForwardMethod.methodId, walkForwardMethod.methodVersion, "runWalkForwardValidation", {
                        stage: "walk_forward_validation",
                        datasetId: source.datasetId,
                        datasetContentHash: source.contentHash,
                        evidence
                    });
                return evidence;
            },
            runConformalValidation: async (
                source, context, measurements, nullEvidence, walkForwardEvidence
            ) => {
                const evidence: ValidationStageEvidence =
                    await adapters.runConformalValidation(
                        source, context, measurements, nullEvidence, walkForwardEvidence
                    );
                validateValidationStageEvidence(evidence, "Conformal validation", context);
                await capture("p4-conformal", "p4_validation",
                    conformalMethod.methodId, conformalMethod.methodVersion, "runConformalValidation", {
                        stage: "conformal_validation",
                        datasetId: source.datasetId,
                        datasetContentHash: source.contentHash,
                        evidence
                    });
                return evidence;
            }
        };

        // A failed queued -> running persistence transition means execution never began.
        // Propagate it instead of manufacturing a failed terminal record that the store
        // is not allowed to accept from the queued state.
        if (!resumingRunning) await this.options.onRunUpdate?.(running);

        try {
            const pipeline = await ResearchPipelineOrchestrator.run(dataset, instrumented);
            const completedAt = now().toISOString();
            const run = validateExperimentRunRecord({
                ...running,
                status: pipeline.status === "completed" ? "completed" :
                    pipeline.status === "partial" || pipeline.status === "blocked" ? "partial" : "failed",
                completedAt,
                artifacts
            });
            await this.options.onRunUpdate?.(run);
            return {
                run,
                pipeline,
                snapshots: Object.freeze([...snapshots]),
                error: null
            };
        } catch (error) {
            const completedAt = now().toISOString();
            const failedRun = validateExperimentRunRecord({
                ...running,
                status: "failed",
                completedAt,
                artifacts
            });
            let message = error instanceof Error ? error.message : String(error);
            try {
                await this.options.onRunUpdate?.(failedRun);
            } catch (persistenceError) {
                message += `; failed to publish terminal run state: ${persistenceError instanceof Error
                    ? persistenceError.message : String(persistenceError)}`;
            }
            return {
                run: failedRun,
                pipeline: null,
                snapshots: Object.freeze([...snapshots]),
                error: message
            };
        }
    }
}

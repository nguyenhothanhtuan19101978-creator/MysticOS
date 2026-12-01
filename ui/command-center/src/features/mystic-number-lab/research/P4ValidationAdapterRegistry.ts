import { hashExperimentSnapshotPayload, type ExperimentSnapshotStore } from "./ImmutableSnapshotStore";
import type { P4ValidationArtifact } from "./P4ValidationAdapters";
import type { P4SourceSequenceExecution, P4SourceSequenceSelection } from "./P4SourceSequenceExecution";
import type { ResearchPipelineAdapters } from "./ResearchPipelineOrchestrator";

export type P4ValidationStage =
    | "p4_null_validation"
    | "p4_walk_forward_validation"
    | "p4_conformal_validation";

export interface P4ValidationAdapterDescriptor {
    readonly adapterId: string;
    readonly adapterVersion: string;
    readonly stage: P4ValidationStage;
    readonly implementationHash: string;
    readonly sourceRevision: string;
}

export type P4SourceBoundEntrypointId =
    | "p4-null-from-source-sequence-v1"
    | "p4-walk-forward-from-source-sequence-v1"
    | "p4-conformal-from-source-sequence-v1";

export interface P4SourceBoundExecutorAttestation {
    readonly adapterId: string;
    readonly adapterVersion: string;
    readonly stage: P4ValidationStage;
    readonly implementationHash: string;
    readonly entrypointId: P4SourceBoundEntrypointId;
}

const SOURCE_BOUND_ENTRYPOINT_BY_STAGE: Readonly<Record<P4ValidationStage, P4SourceBoundEntrypointId>> = Object.freeze({
    p4_null_validation: "p4-null-from-source-sequence-v1",
    p4_walk_forward_validation: "p4-walk-forward-from-source-sequence-v1",
    p4_conformal_validation: "p4-conformal-from-source-sequence-v1"
});

/** Creates a normalized attestation record. This record is declarative, not a cryptographic proof. */
export function createP4SourceBoundExecutorAttestation(
    descriptor: P4ValidationAdapterDescriptor
): P4SourceBoundExecutorAttestation {
    const normalized = validateDescriptor(descriptor);
    return Object.freeze({
        adapterId: normalized.adapterId,
        adapterVersion: normalized.adapterVersion,
        stage: normalized.stage,
        implementationHash: normalized.implementationHash,
        entrypointId: SOURCE_BOUND_ENTRYPOINT_BY_STAGE[normalized.stage]
    });
}

function validateSourceBoundAttestation(
    descriptor: P4ValidationAdapterDescriptor,
    attestation: P4SourceBoundExecutorAttestation
): P4SourceBoundExecutorAttestation {
    if (!attestation || typeof attestation !== "object") {
        throw new Error("A source-bound executor attestation is required.");
    }
    const normalized = validateDescriptor({
        adapterId: attestation.adapterId,
        adapterVersion: attestation.adapterVersion,
        stage: attestation.stage,
        implementationHash: attestation.implementationHash,
        sourceRevision: descriptor.sourceRevision
    });
    if (normalized.adapterId !== descriptor.adapterId ||
        normalized.adapterVersion !== descriptor.adapterVersion ||
        normalized.stage !== descriptor.stage) {
        throw new Error("Source-bound attestation identity/version/stage does not match the registered adapter.");
    }
    if (normalized.implementationHash !== descriptor.implementationHash) {
        throw new Error("Source-bound attestation implementation hash does not match the registered descriptor.");
    }
    if (attestation.entrypointId !== SOURCE_BOUND_ENTRYPOINT_BY_STAGE[descriptor.stage]) {
        throw new Error("Source-bound attestation entrypoint does not match the required stage-specific entrypoint.");
    }
    return Object.freeze({
        adapterId: normalized.adapterId,
        adapterVersion: normalized.adapterVersion,
        stage: normalized.stage,
        implementationHash: normalized.implementationHash,
        entrypointId: attestation.entrypointId
    });
}

export interface P4ValidationAdapterRequest {
    readonly adapterId: string;
    readonly adapterVersion: string;
    readonly stage: P4ValidationStage;
}

type P4SourceSequenceExecutionFactory = (selection: P4SourceSequenceSelection) => Promise<P4SourceSequenceExecution>;

type P4NullStageExecutor = (
    dataset: Parameters<ResearchPipelineAdapters["runNullValidation"]>[0],
    context: Parameters<ResearchPipelineAdapters["runNullValidation"]>[1],
    measurements: Parameters<ResearchPipelineAdapters["runNullValidation"]>[2],
    sourceProjection: import("./P4SourceProjection").P4CanonicalSourceProjection,
    createSourceSequenceExecution: P4SourceSequenceExecutionFactory
) => ReturnType<ResearchPipelineAdapters["runNullValidation"]>;

type P4WalkForwardStageExecutor = (
    dataset: Parameters<ResearchPipelineAdapters["runWalkForwardValidation"]>[0],
    context: Parameters<ResearchPipelineAdapters["runWalkForwardValidation"]>[1],
    measurements: Parameters<ResearchPipelineAdapters["runWalkForwardValidation"]>[2],
    nullEvidence: Parameters<ResearchPipelineAdapters["runWalkForwardValidation"]>[3],
    sourceProjection: import("./P4SourceProjection").P4CanonicalSourceProjection,
    createSourceSequenceExecution: P4SourceSequenceExecutionFactory
) => ReturnType<ResearchPipelineAdapters["runWalkForwardValidation"]>;

type P4ConformalStageExecutor = (
    dataset: Parameters<ResearchPipelineAdapters["runConformalValidation"]>[0],
    context: Parameters<ResearchPipelineAdapters["runConformalValidation"]>[1],
    measurements: Parameters<ResearchPipelineAdapters["runConformalValidation"]>[2],
    nullEvidence: Parameters<ResearchPipelineAdapters["runConformalValidation"]>[3],
    walkForwardEvidence: Parameters<ResearchPipelineAdapters["runConformalValidation"]>[4],
    sourceProjection: import("./P4SourceProjection").P4CanonicalSourceProjection,
    createSourceSequenceExecution: P4SourceSequenceExecutionFactory
) => ReturnType<ResearchPipelineAdapters["runConformalValidation"]>;

export interface P4ValidationStageExecutorMap {
    readonly p4_null_validation: P4NullStageExecutor;
    readonly p4_walk_forward_validation: P4WalkForwardStageExecutor;
    readonly p4_conformal_validation: P4ConformalStageExecutor;
}


const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function requireText(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function validateDescriptor(value: P4ValidationAdapterDescriptor): P4ValidationAdapterDescriptor {
    requireText(value?.adapterId, "adapterId");
    requireText(value?.adapterVersion, "adapterVersion");
    requireText(value?.stage, "stage");
    requireText(value?.sourceRevision, "sourceRevision");
    if (!["p4_null_validation", "p4_walk_forward_validation", "p4_conformal_validation"].includes(value.stage)) {
        throw new Error("Unsupported P4 validation stage.");
    }
    if (typeof value.implementationHash !== "string" || !HASH_PATTERN.test(value.implementationHash)) {
        throw new Error("implementationHash must be a SHA-256 hash.");
    }
    return Object.freeze({
        adapterId: value.adapterId,
        adapterVersion: value.adapterVersion,
        stage: value.stage,
        implementationHash: value.implementationHash.toLowerCase(),
        sourceRevision: value.sourceRevision
    });
}

/** Immutable-by-interface registry. Duplicate identities are rejected, never replaced. */
export class P4ValidationAdapterRegistry {
    private readonly entries = new Map<string, P4ValidationAdapterDescriptor>();
    private readonly executors = new Map<string, P4ValidationStageExecutorMap[P4ValidationStage]>();
    private readonly sourceBoundExecutors = new Map<string, P4SourceBoundExecutorAttestation>();

    register(descriptor: P4ValidationAdapterDescriptor): void {
        const entry = validateDescriptor(descriptor);
        const key = this.key(entry);
        if (this.entries.has(key)) {
            throw new Error("P4 adapter identity is already registered and cannot be replaced.");
        }
        this.entries.set(key, entry);
    }

    resolve(request: P4ValidationAdapterRequest): P4ValidationAdapterDescriptor {
        requireText(request?.adapterId, "adapterId");
        requireText(request?.adapterVersion, "adapterVersion");
        const entry = this.entries.get(this.key(request));
        if (!entry) throw new Error("P4 validation adapter is not registered for the requested identity/version/stage.");
        return entry;
    }

    registerExecutor<TStage extends P4ValidationStage>(
        request: P4ValidationAdapterRequest & { readonly stage: TStage },
        executor: P4ValidationStageExecutorMap[TStage]
    ): void {
        this.registerExecutorInternal(request, executor, false);
    }

    /**
     * Explicit production registration path for reviewed adapters that invoke
     * the stage-specific P5.8.17 source-sequence entrypoint.
     */
    registerSourceBoundExecutor<TStage extends P4ValidationStage>(
        request: P4ValidationAdapterRequest & { readonly stage: TStage },
        executor: P4ValidationStageExecutorMap[TStage],
        attestation: P4SourceBoundExecutorAttestation
    ): void {
        this.registerExecutorInternal(request, executor, false);
        const descriptor = this.resolve(request);
        const key = this.key(descriptor);
        const validated = validateSourceBoundAttestation(descriptor, attestation);
        this.sourceBoundExecutors.set(key, validated);
    }

    private registerExecutorInternal<TStage extends P4ValidationStage>(
        request: P4ValidationAdapterRequest & { readonly stage: TStage },
        executor: P4ValidationStageExecutorMap[TStage],
        sourceBound: boolean
    ): void {
        const descriptor = this.resolve(request);
        const key = this.key(descriptor);
        if (this.executors.has(key)) {
            throw new Error("P4 adapter executor is already registered and cannot be replaced.");
        }
        if (typeof executor !== "function") {
            throw new Error("P4 adapter executor must be a function.");
        }
        this.executors.set(key, executor as P4ValidationStageExecutorMap[P4ValidationStage]);
        if (sourceBound) throw new Error("Source-bound registration must use a validated attestation.");
    }

    assertSourceBoundExecutorForStage<TStage extends P4ValidationStage>(stage: TStage): void {
        const matches = this.list().filter(entry => entry.stage === stage);
        if (matches.length !== 1) {
            throw new Error("Production P4 registry requires exactly one adapter for stage " + stage + ".");
        }
        const descriptor = matches[0];
        const key = this.key(descriptor);
        if (!this.executors.has(key) || !this.sourceBoundExecutors.has(key)) {
            throw new Error(
                "Production P4 adapter " + descriptor.adapterId +
                " must be registered through registerSourceBoundExecutor."
            );
        }
    }

    isSourceBoundExecutor(request: P4ValidationAdapterRequest): boolean {
        const descriptor = this.resolve(request);
        return this.sourceBoundExecutors.has(this.key(descriptor));
    }

    resolveExecutor<TStage extends P4ValidationStage>(
        request: P4ValidationAdapterRequest & { readonly stage: TStage }
    ): P4ValidationStageExecutorMap[TStage] {
        const descriptor = this.resolve(request);
        const executor = this.executors.get(this.key(descriptor));
        if (!executor) {
            throw new Error("P4 validation adapter has no executable handler registered for " + descriptor.adapterId + ".");
        }
        return executor as P4ValidationStageExecutorMap[TStage];
    }

    resolveExecutorForStage<TStage extends P4ValidationStage>(
        stage: TStage
    ): {
        readonly descriptor: P4ValidationAdapterDescriptor & { readonly stage: TStage };
        readonly execute: P4ValidationStageExecutorMap[TStage];
    } {
        const matches = this.list().filter(entry => entry.stage === stage);
        if (matches.length !== 1) {
            throw new Error("P4 runtime requires exactly one registered adapter for stage " + stage + ".");
        }
        const descriptor = matches[0] as P4ValidationAdapterDescriptor & { readonly stage: TStage };
        return Object.freeze({
            descriptor,
            execute: this.resolveExecutor({
                adapterId: descriptor.adapterId,
                adapterVersion: descriptor.adapterVersion,
                stage
            })
        });
    }

    list(): readonly P4ValidationAdapterDescriptor[] {
        return Object.freeze([...this.entries.values()].sort((a, b) =>
            a.adapterId.localeCompare(b.adapterId) ||
            a.adapterVersion.localeCompare(b.adapterVersion) ||
            a.stage.localeCompare(b.stage)
        ));
    }

    sourceBoundAttestation(request: P4ValidationAdapterRequest): P4SourceBoundExecutorAttestation | undefined {
        const descriptor = this.resolve(request);
        return this.sourceBoundExecutors.get(this.key(descriptor));
    }

    async manifestHash(): Promise<string> {
        return hashExperimentSnapshotPayload(this.list());
    }

    private key(value: Pick<P4ValidationAdapterDescriptor, "adapterId" | "adapterVersion" | "stage">): string {
        return JSON.stringify([value.adapterId, value.adapterVersion, value.stage]);
    }
}

export interface PersistedP4ValidationArtifact {
    readonly snapshotId: string;
    readonly runId: string;
    readonly contentHash: string;
    readonly artifact: P4ValidationArtifact<P4ValidationStage, unknown>;
}

/**
 * Appends a P4 artifact to the run's immutable snapshot store. It never updates
 * or deletes an existing snapshot. Reusing a snapshotId is rejected by the store.
 */
export async function persistP4ValidationArtifact(input: {
    readonly store: ExperimentSnapshotStore;
    readonly snapshotId: string;
    readonly runId: string;
    readonly createdAt: string;
    readonly artifact: P4ValidationArtifact<P4ValidationStage, unknown>;
}): Promise<PersistedP4ValidationArtifact> {
    requireText(input.snapshotId, "snapshotId");
    requireText(input.runId, "runId");
    if (!Number.isFinite(Date.parse(input.createdAt)) ||
        new Date(Date.parse(input.createdAt)).toISOString() !== input.createdAt) {
        throw new Error("createdAt must be a canonical ISO timestamp.");
    }
    const artifact = input.artifact;
    if (!artifact || artifact.schemaVersion !== 1 ||
        !["p4_null_validation", "p4_walk_forward_validation", "p4_conformal_validation"].includes(artifact.stage)) {
        throw new Error("A supported P4 validation artifact is required.");
    }
    for (const [field, value] of [
        ["configurationHash", artifact.preregistration?.configurationHash],
        ["datasetContentHash", artifact.preregistration?.datasetContentHash],
        ["contextHash", artifact.preregistration?.contextHash],
        ["inputHash", artifact.inputHash],
        ["resultHash", artifact.resultHash]
    ] as const) {
        if (typeof value !== "string" || !HASH_PATTERN.test(value)) {
            throw new Error(field + " must be a SHA-256 hash before persistence.");
        }
    }
    const verifiedInputHash = await hashExperimentSnapshotPayload(artifact.input);
    if (verifiedInputHash.toLowerCase() !== artifact.inputHash.toLowerCase()) {
        throw new Error("P4 artifact inputHash does not match its canonical input payload.");
    }
    const verifiedResultHash = await hashExperimentSnapshotPayload(artifact.result);
    if (verifiedResultHash.toLowerCase() !== artifact.resultHash.toLowerCase()) {
        throw new Error("P4 artifact resultHash does not match its canonical result payload.");
    }
    const payload = {
        schemaVersion: 1,
        artifactKind: "p4-validation-artifact",
        runId: input.runId,
        stage: artifact.stage,
        preregistration: artifact.preregistration,
        inputHash: artifact.inputHash,
        input: artifact.input,
        resultHash: artifact.resultHash,
        result: artifact.result
    };
    const contentHash = await hashExperimentSnapshotPayload(payload);
    await input.store.append({
        snapshotId: input.snapshotId,
        runId: input.runId,
        createdAt: input.createdAt,
        contentHash,
        payload
    });
    return Object.freeze({
        snapshotId: input.snapshotId,
        runId: input.runId,
        contentHash,
        artifact
    });
}

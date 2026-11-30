import type { DeterministicPipelineProvenance } from "./DeterministicResearch";

export interface ExperimentDatasetReference {
    readonly datasetVersion: string;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
    readonly drawCount: number;
    readonly contentHash: string;
}

export interface ExperimentCodeVersion {
    readonly gitSha: string;
    readonly applicationVersion: string;
}

export interface ExperimentRuntime {
    readonly runtimeName: string;
    readonly runtimeVersion: string;
    readonly dependencyLockHash: string;
}

export interface ExperimentWindow {
    readonly unit: "eligible-draws";
    readonly startInclusive: number;
    readonly endExclusive: number;
}

export interface ExperimentMethodVersion {
    readonly methodId: string;
    readonly methodVersion: string;
}

export interface ExperimentNullModel {
    readonly modelId: string;
    readonly modelVersion: string;
    readonly seed: number;
    readonly parameters: Readonly<Record<string, unknown>>;
}

export interface ExperimentHypothesisReference {
    readonly hypothesisId: string;
    readonly hypothesisVersion: string;
}

export interface ExperimentAdapterProvenance {
    readonly adapterId: string;
    readonly adapterVersion: string;
    readonly implementationHash: string;
    readonly sourceRevision: string;
}

export interface ExperimentRunConfiguration {
    readonly window: ExperimentWindow;
    readonly methods: readonly ExperimentMethodVersion[];
    readonly nullModels: readonly ExperimentNullModel[];
    readonly hypothesis: ExperimentHypothesisReference;
    /** Required by the production runtime; optional for legacy contract fixtures. */
    readonly pipelineVersion?: string;
    /** Content hash of the complete versioned adapter manifest. */
    readonly adapterManifestHash?: string;
    readonly adapters?: readonly ExperimentAdapterProvenance[];
    /** Full deterministic adapter identity and role-keyed pipeline request hash. */
    readonly deterministicProvenance?: DeterministicPipelineProvenance;
}

export type ExperimentArtifactStage = "p3_measurement" | "p4_validation";

export interface ExperimentArtifactReference {
    readonly artifactId: string;
    readonly stage: ExperimentArtifactStage;
    readonly methodId: string;
    readonly methodVersion: string;
    readonly contentHash: string;
    readonly mediaType: string;
}

export interface ExperimentRunRecord {
    readonly schemaVersion: 1;
    readonly runId: string;
    readonly experimentId: string;
    readonly status: "queued" | "running" | "completed" | "partial" | "failed";
    readonly createdAt: string;
    readonly startedAt?: string;
    readonly completedAt?: string;
    readonly dataset: ExperimentDatasetReference;
    readonly codeVersion: ExperimentCodeVersion;
    readonly runtime: ExperimentRuntime;
    readonly configuration: ExperimentRunConfiguration;
    readonly artifacts: readonly ExperimentArtifactReference[];
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;
const GIT_SHA_PATTERN = /^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i;

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${field} is required.`);
    }
}

function requireHash(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || !SHA256_PATTERN.test(value)) {
        throw new Error(`${field} must be a SHA-256 hash.`);
    }
}

function requireTimestamp(value: unknown, field: string): number {
    requireNonBlank(value, field);
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString() !== value) {
        throw new Error(`${field} must be a valid canonical ISO timestamp.`);
    }
    return timestamp;
}

function canonicalize(value: unknown, path = "value"): unknown {
    if (value === null || typeof value === "string" || typeof value === "boolean") return value;
    if (typeof value === "number") {
        if (!Number.isFinite(value)) throw new Error(`${path} must not contain a non-finite number.`);
        return value;
    }
    if (Array.isArray(value)) return value.map((item, index) => canonicalize(item, `${path}[${index}]`));
    if (!isRecord(value)) throw new Error(`${path} contains an unsupported value.`);

    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
        throw new Error(`${path} must contain only plain objects.`);
    }

    return Object.keys(value).sort().reduce<Record<string, unknown>>((result, key) => {
        const child = value[key];
        if (child === undefined) throw new Error(`${path}.${key} must not be undefined.`);
        result[key] = canonicalize(child, `${path}.${key}`);
        return result;
    }, {});
}

function cloneCanonical<T>(value: T): T {
    return JSON.parse(JSON.stringify(canonicalize(value))) as T;
}

/**
 * Validate and detach an experiment run record. Timestamp metadata is retained
 * but is not used to derive dataset or artifact hashes.
 */
export function validateExperimentRunRecord(input: unknown): ExperimentRunRecord {
    if (!isRecord(input)) throw new Error("Experiment run record must be an object.");
    if (input.schemaVersion !== 1) throw new Error("Unsupported experiment run schemaVersion.");

    for (const field of ["runId", "experimentId", "status"] as const) {
        requireNonBlank(input[field], field);
    }
    if (!["queued", "running", "completed", "partial", "failed"].includes(String(input.status))) {
        throw new Error("status is not a supported experiment run status.");
    }

    const createdAt = requireTimestamp(input.createdAt, "createdAt");
    const hasStartedAt = input.startedAt !== undefined;
    const hasCompletedAt = input.completedAt !== undefined;
    const startedAt = hasStartedAt
        ? requireTimestamp(input.startedAt, "startedAt")
        : undefined;
    const completedAt = hasCompletedAt
        ? requireTimestamp(input.completedAt, "completedAt")
        : undefined;
    const status = input.status;

    if (status === "queued" && (hasStartedAt || hasCompletedAt)) {
        throw new Error("queued runs must not have startedAt or completedAt timestamps.");
    }
    if (status === "running" && (!hasStartedAt || hasCompletedAt)) {
        throw new Error("running runs require startedAt and must not have completedAt.");
    }
    if ((status === "completed" || status === "partial") && (!hasStartedAt || !hasCompletedAt)) {
        throw new Error("completed and partial runs require startedAt and completedAt timestamps.");
    }
    if (status === "failed" && !hasCompletedAt) {
        throw new Error("failed runs require completedAt as the terminal timestamp.");
    }
    if (startedAt !== undefined && startedAt < createdAt) {
        throw new Error("Experiment run startedAt must not precede createdAt.");
    }
    if (completedAt !== undefined &&
        (completedAt < createdAt || (startedAt !== undefined && completedAt < startedAt))) {
        throw new Error("Experiment run timestamps have invalid chronology.");
    }

    if (!isRecord(input.dataset)) throw new Error("dataset is required.");
    const dataset = input.dataset;
    for (const field of ["datasetVersion", "lotteryTypeId", "regionId", "definitionVersion"] as const) {
        requireNonBlank(dataset[field], `dataset.${field}`);
    }
    if (!Number.isSafeInteger(dataset.drawCount) || Number(dataset.drawCount) <= 0) {
        throw new Error("dataset.drawCount must be a positive safe integer.");
    }
    requireHash(dataset.contentHash, "dataset content hash");

    if (!isRecord(input.codeVersion)) throw new Error("codeVersion is required.");
    requireNonBlank(input.codeVersion.applicationVersion, "codeVersion.applicationVersion");
    if (typeof input.codeVersion.gitSha !== "string" || !GIT_SHA_PATTERN.test(input.codeVersion.gitSha)) {
        throw new Error("codeVersion.gitSha must be a 40- or 64-character hexadecimal Git SHA.");
    }

    if (!isRecord(input.runtime)) throw new Error("runtime is required.");
    requireNonBlank(input.runtime.runtimeName, "runtime.runtimeName");
    requireNonBlank(input.runtime.runtimeVersion, "runtime.runtimeVersion");
    requireHash(input.runtime.dependencyLockHash, "runtime dependency lock hash");

    if (!isRecord(input.configuration)) throw new Error("configuration is required.");
    const configuration = input.configuration;
    if (!isRecord(configuration.window)) throw new Error("configuration.window is required.");
    const window = configuration.window;
    if (window.unit !== "eligible-draws" ||
        !Number.isSafeInteger(window.startInclusive) ||
        !Number.isSafeInteger(window.endExclusive) ||
        Number(window.startInclusive) < 0 ||
        Number(window.endExclusive) <= Number(window.startInclusive) ||
        Number(window.endExclusive) > Number(dataset.drawCount)) {
        throw new Error("Research window must be within the immutable dataset draw count.");
    }

    if (!Array.isArray(configuration.methods) || configuration.methods.length === 0) {
        throw new Error("configuration.methods must contain at least one versioned method.");
    }
    for (const [index, method] of configuration.methods.entries()) {
        if (!isRecord(method)) throw new Error(`configuration.methods[${index}] must be an object.`);
        requireNonBlank(method.methodId, `configuration.methods[${index}].methodId`);
        requireNonBlank(method.methodVersion, `configuration.methods[${index}].methodVersion`);
    }

    if (!Array.isArray(configuration.nullModels)) {
        throw new Error("configuration.nullModels must be an array.");
    }
    for (const [index, model] of configuration.nullModels.entries()) {
        if (!isRecord(model)) throw new Error(`configuration.nullModels[${index}] must be an object.`);
        requireNonBlank(model.modelId, `configuration.nullModels[${index}].modelId`);
        requireNonBlank(model.modelVersion, `configuration.nullModels[${index}].modelVersion`);
        if (!Number.isSafeInteger(model.seed)) {
            throw new Error(`configuration.nullModels[${index}].seed must be a finite safe integer.`);
        }
        if (!isRecord(model.parameters)) {
            throw new Error(`configuration.nullModels[${index}].parameters must be an object.`);
        }
    }

    if (!isRecord(configuration.hypothesis)) throw new Error("configuration.hypothesis is required.");
    requireNonBlank(configuration.hypothesis.hypothesisId, "configuration.hypothesis.hypothesisId");
    requireNonBlank(configuration.hypothesis.hypothesisVersion, "configuration.hypothesis.hypothesisVersion");

    if (configuration.pipelineVersion !== undefined) {
        requireNonBlank(configuration.pipelineVersion, "configuration.pipelineVersion");
    }
    if (configuration.adapterManifestHash !== undefined) {
        requireHash(configuration.adapterManifestHash, "configuration.adapterManifestHash");
    }
    if (configuration.adapters !== undefined) {
        if (!Array.isArray(configuration.adapters) || configuration.adapters.length === 0) {
            throw new Error("configuration.adapters must contain versioned adapter provenance.");
        }
        const adapterIds = new Set<string>();
        for (const [index, adapter] of configuration.adapters.entries()) {
            if (!isRecord(adapter)) throw new Error(`configuration.adapters[${index}] must be an object.`);
            requireNonBlank(adapter.adapterId, `configuration.adapters[${index}].adapterId`);
            requireNonBlank(adapter.adapterVersion, `configuration.adapters[${index}].adapterVersion`);
            requireHash(adapter.implementationHash, `configuration.adapters[${index}].implementationHash`);
            requireNonBlank(adapter.sourceRevision, `configuration.adapters[${index}].sourceRevision`);
            if (adapterIds.has(String(adapter.adapterId))) {
                throw new Error("Duplicate adapter provenance identity is not allowed.");
            }
            adapterIds.add(String(adapter.adapterId));
        }
    }

    if (configuration.deterministicProvenance !== undefined) {
        const provenance = configuration.deterministicProvenance;
        if (!isRecord(provenance)) {
            throw new Error("configuration.deterministicProvenance must be an object.");
        }
        requireHash(provenance.datasetConsensusHash, "deterministic provenance dataset consensus hash");
        if (String(provenance.datasetConsensusHash).toLowerCase() !== String(dataset.contentHash).toLowerCase()) {
            throw new Error("Deterministic provenance dataset hash must match the run dataset.");
        }
        requireHash(provenance.pipelineRequestHash, "deterministic pipeline request hash");
        if (!Array.isArray(provenance.adapters) || provenance.adapters.length === 0) {
            throw new Error("Deterministic provenance must contain adapter records.");
        }
        const roles = new Set<string>();
        const deterministicAdapterIds = new Set<string>();
        for (const [index, adapter] of provenance.adapters.entries()) {
            if (!isRecord(adapter)) {
                throw new Error(`deterministicProvenance.adapters[${index}] must be an object.`);
            }
            for (const field of ["adapterId", "roleId", "algorithmId", "algorithmVersion"] as const) {
                requireNonBlank(adapter[field], `deterministicProvenance.adapters[${index}].${field}`);
            }
            for (const field of ["implementationHash", "configHash", "datasetConsensusHash"] as const) {
                requireHash(adapter[field], `deterministicProvenance.adapters[${index}].${field}`);
            }
            if (String(adapter.datasetConsensusHash).toLowerCase() !== String(dataset.contentHash).toLowerCase()) {
                throw new Error(`deterministicProvenance.adapters[${index}] references a different dataset hash.`);
            }
            if (roles.has(String(adapter.roleId)) || deterministicAdapterIds.has(String(adapter.adapterId))) {
                throw new Error("Duplicate deterministic adapter role or identity is not allowed.");
            }
            roles.add(String(adapter.roleId));
            deterministicAdapterIds.add(String(adapter.adapterId));
            if (!isRecord(adapter.seedSpec)) {
                throw new Error(`deterministicProvenance.adapters[${index}].seedSpec is required.`);
            }
            const seed = adapter.seedSpec;
            requireNonBlank(seed.rootSeed, `deterministicProvenance.adapters[${index}].seedSpec.rootSeed`);
            requireNonBlank(seed.roleStreamKey, `deterministicProvenance.adapters[${index}].seedSpec.roleStreamKey`);
            if (!Number.isSafeInteger(seed.derivedSeedUint32) ||
                Number(seed.derivedSeedUint32) < 0 || Number(seed.derivedSeedUint32) > 0xffff_ffff) {
                throw new Error("Deterministic provenance derivedSeedUint32 must be an unsigned 32-bit integer.");
            }
            if (seed.prngAlgorithm !== "mulberry32" && seed.prngAlgorithm !== "sfc32") {
                throw new Error("Deterministic provenance PRNG algorithm is unsupported.");
            }
            if (seed.sampleCount !== undefined &&
                (!Number.isSafeInteger(seed.sampleCount) || Number(seed.sampleCount) < 1)) {
                throw new Error("Deterministic provenance sampleCount must be a positive safe integer.");
            }
        }
        if (configuration.pipelineVersion === undefined) {
            throw new Error("Deterministic provenance requires configuration.pipelineVersion.");
        }
    }

    if (!Array.isArray(input.artifacts)) throw new Error("artifacts must be an array.");
    const artifactIds = new Set<string>();
    for (const [index, artifact] of input.artifacts.entries()) {
        if (!isRecord(artifact)) throw new Error(`artifacts[${index}] must be an object.`);
        requireNonBlank(artifact.artifactId, `artifacts[${index}].artifactId`);
        if (artifactIds.has(String(artifact.artifactId))) {
            throw new Error("Duplicate artifact identity is not allowed.");
        }
        artifactIds.add(String(artifact.artifactId));
        if (artifact.stage !== "p3_measurement" && artifact.stage !== "p4_validation") {
            throw new Error(`artifacts[${index}].stage is unsupported.`);
        }
        requireNonBlank(artifact.methodId, `artifacts[${index}].methodId`);
        requireNonBlank(artifact.methodVersion, `artifacts[${index}].methodVersion`);
        requireHash(artifact.contentHash, `artifact content hash at index ${index}`);
        requireNonBlank(artifact.mediaType, `artifacts[${index}].mediaType`);
    }

    return cloneCanonical(input) as unknown as ExperimentRunRecord;
}

/** Serialize records with stable object-key order while preserving array order. */
export function serializeExperimentRunRecord(input: ExperimentRunRecord): string {
    const validated = validateExperimentRunRecord(input);
    return JSON.stringify(canonicalize(validated));
}

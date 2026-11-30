import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";

export type DeterministicPrngAlgorithm = "sfc32" | "mulberry32";

export interface DeterministicSeedSpec {
    readonly rootSeed: string;
    readonly roleStreamKey: string;
    readonly derivedSeedUint32: number;
    readonly prngAlgorithm: DeterministicPrngAlgorithm;
    readonly sampleCount?: number;
}

export interface AdapterVersionDescriptor {
    readonly adapterId: string;
    readonly algorithmId: string;
    readonly algorithmVersion: string;
    readonly implementationHash: string;
    readonly configHash: string;
    readonly seedSpec: DeterministicSeedSpec;
}

export interface AdapterProvenance extends AdapterVersionDescriptor {
    readonly roleId: string;
    readonly datasetConsensusHash: string;
}

export interface PipelineRequestHashInput {
    readonly pipelineVersion: string;
    readonly datasetConsensusHash: string;
    readonly adapterVersionHashes: Readonly<Record<string, string>>;
}

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

/**
 * Canonical JSON projection for version/request hashing.
 * Object keys are sorted and undefined object properties are omitted.
 * Undefined array entries, non-finite numbers, cycles and non-plain objects
 * are rejected rather than silently coerced.
 */
export function canonicalizeResearchValue(value: unknown, path = "value", seen = new Set<object>()): unknown {
    if (value === null || typeof value === "string" || typeof value === "boolean") return value;
    if (typeof value === "number") {
        if (!Number.isFinite(value)) throw new Error(path + " must not contain NaN or Infinity.");
        return value;
    }
    if (Array.isArray(value)) {
        if (seen.has(value)) throw new Error(path + " must not contain circular references.");
        seen.add(value);
        const result = value.map((item, index) => {
            if (item === undefined) throw new Error(path + "[" + index + "] must not be undefined.");
            return canonicalizeResearchValue(item, path + "[" + index + "]", seen);
        });
        seen.delete(value);
        return result;
    }
    if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        const prototype = Object.getPrototypeOf(value);
        if (prototype !== Object.prototype && prototype !== null) {
            throw new Error(path + " must contain only plain objects.");
        }
        if (seen.has(value)) throw new Error(path + " must not contain circular references.");
        seen.add(value);
        const result: Record<string, unknown> = {};
        for (const key of Object.keys(record).sort()) {
            if (record[key] !== undefined) {
                result[key] = canonicalizeResearchValue(record[key], path + "." + key, seen);
            }
        }
        seen.delete(value);
        return result;
    }
    throw new Error(path + " contains an unsupported value.");
}

export async function sha256CanonicalResearchValue(value: unknown): Promise<string> {
    return hashExperimentSnapshotPayload(canonicalizeResearchValue(value));
}

/** FNV-1a 32-bit derivation; deterministic and explicitly non-cryptographic. */
export function deriveRoleSeedUint32(rootSeed: string, roleStreamKey: string): number {
    assertNonBlank(rootSeed, "rootSeed");
    assertNonBlank(roleStreamKey, "roleStreamKey");
    const material = rootSeed + "::" + roleStreamKey;
    let hash = 0x811c9dc5;
    for (let index = 0; index < material.length; index += 1) {
        hash ^= material.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
}

/** Mulberry32 PRNG. Suitable for reproducible simulation, never cryptography. */
export function createMulberry32(seedUint32: number): () => number {
    if (!Number.isSafeInteger(seedUint32) || seedUint32 < 0 || seedUint32 > 0xffff_ffff) {
        throw new Error("seedUint32 must be an unsigned 32-bit integer.");
    }
    let state = seedUint32 >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let value = Math.imul(state ^ (state >>> 15), 1 | state);
        value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
        return ((value ^ (value >>> 14)) >>> 0) / 0x1_0000_0000;
    };
}

/** SFC32 initialized from one 32-bit seed using four deterministic words. */
export function createSfc32(seedUint32: number): () => number {
    if (!Number.isSafeInteger(seedUint32) || seedUint32 < 0 || seedUint32 > 0xffff_ffff) {
        throw new Error("seedUint32 must be an unsigned 32-bit integer.");
    }
    let a = seedUint32 >>> 0;
    let b = (a ^ 0x9e3779b9) >>> 0;
    let c = (a ^ 0x243f6a88) >>> 0;
    let d = (a ^ 0xb7e15162) >>> 0;
    return () => {
        const result = (((a + b) | 0) + d) | 0;
        d = (d + 1) | 0;
        a = b ^ (b >>> 9);
        b = (c + (c << 3)) | 0;
        c = ((c << 21) | (c >>> 11));
        c = (c + result) | 0;
        return (result >>> 0) / 0x1_0000_0000;
    };
}

export function createDeterministicPrng(seedSpec: Pick<DeterministicSeedSpec, "derivedSeedUint32" | "prngAlgorithm">): () => number {
    if (!seedSpec || typeof seedSpec !== "object") {
        throw new Error("A deterministic PRNG seed specification is required.");
    }
    if (seedSpec.prngAlgorithm !== "mulberry32" && seedSpec.prngAlgorithm !== "sfc32") {
        throw new Error("Unsupported deterministic PRNG algorithm.");
    }
    return seedSpec.prngAlgorithm === "mulberry32"
        ? createMulberry32(seedSpec.derivedSeedUint32)
        : createSfc32(seedSpec.derivedSeedUint32);
}

export function createDeterministicSeedSpec(input: {
    readonly rootSeed: string;
    readonly roleStreamKey: string;
    readonly prngAlgorithm?: DeterministicPrngAlgorithm;
    readonly sampleCount?: number;
}): DeterministicSeedSpec {
    const { rootSeed, roleStreamKey } = input;
    const prngAlgorithm = input.prngAlgorithm ?? "mulberry32";
    assertNonBlank(rootSeed, "rootSeed");
    assertNonBlank(roleStreamKey, "roleStreamKey");
    if (prngAlgorithm !== "sfc32" && prngAlgorithm !== "mulberry32") {
        throw new Error("Unsupported deterministic PRNG algorithm.");
    }
    if (input.sampleCount !== undefined &&
        (!Number.isSafeInteger(input.sampleCount) || input.sampleCount < 1)) {
        throw new Error("sampleCount must be a positive safe integer when supplied.");
    }
    return Object.freeze({
        rootSeed,
        roleStreamKey,
        derivedSeedUint32: deriveRoleSeedUint32(rootSeed, roleStreamKey),
        prngAlgorithm,
        ...(input.sampleCount === undefined ? {} : { sampleCount: input.sampleCount })
    });
}

export function deriveSurrogateSeedSpec(
    rootSeed: string,
    surrogateIndex: number,
    prngAlgorithm: DeterministicPrngAlgorithm = "mulberry32"
): DeterministicSeedSpec {
    if (!Number.isSafeInteger(surrogateIndex) || surrogateIndex < 0) {
        throw new Error("surrogateIndex must be a non-negative safe integer.");
    }
    return createDeterministicSeedSpec({
        rootSeed,
        roleStreamKey: "role:null_model:surrogate:" + surrogateIndex,
        prngAlgorithm
    });
}

export async function computeAdapterVersionHash(desc: AdapterVersionDescriptor): Promise<string> {
    assertNonBlank(desc.adapterId, "adapterId");
    assertNonBlank(desc.algorithmId, "algorithmId");
    assertNonBlank(desc.algorithmVersion, "algorithmVersion");
    if (!SHA256_PATTERN.test(desc.implementationHash)) {
        throw new Error("implementationHash must be a SHA-256 digest.");
    }
    if (!SHA256_PATTERN.test(desc.configHash)) {
        throw new Error("configHash must be a SHA-256 digest.");
    }
    const seed = desc.seedSpec;
    assertNonBlank(seed.rootSeed, "seedSpec.rootSeed");
    assertNonBlank(seed.roleStreamKey, "seedSpec.roleStreamKey");
    if (seed.prngAlgorithm !== "sfc32" && seed.prngAlgorithm !== "mulberry32") {
        throw new Error("seedSpec.prngAlgorithm is unsupported.");
    }
    if (seed.sampleCount !== undefined &&
        (!Number.isSafeInteger(seed.sampleCount) || seed.sampleCount < 1)) {
        throw new Error("seedSpec.sampleCount must be a positive safe integer when supplied.");
    }
    if (deriveRoleSeedUint32(seed.rootSeed, seed.roleStreamKey) !== seed.derivedSeedUint32) {
        throw new Error("seedSpec.derivedSeedUint32 does not match its root seed and role stream key.");
    }
    return sha256CanonicalResearchValue({
        adapterId: desc.adapterId,
        algorithmId: desc.algorithmId,
        algorithmVersion: desc.algorithmVersion,
        implementationHash: desc.implementationHash.toLowerCase(),
        configHash: desc.configHash.toLowerCase(),
        seedSpec: seed
    });
}

export async function computePipelineRequestHash(input: PipelineRequestHashInput): Promise<string> {
    assertNonBlank(input.pipelineVersion, "pipelineVersion");
    if (!SHA256_PATTERN.test(input.datasetConsensusHash)) {
        throw new Error("datasetConsensusHash must be a verified SHA-256 digest.");
    }
    const roles = Object.keys(input.adapterVersionHashes).sort();
    if (roles.length === 0) throw new Error("At least one adapter version hash is required.");
    for (const role of roles) {
        assertNonBlank(role, "adapter roleId");
        if (!SHA256_PATTERN.test(input.adapterVersionHashes[role])) {
            throw new Error("Adapter version hash for " + role + " must be a SHA-256 digest.");
        }
    }
    return sha256CanonicalResearchValue({
        pipelineVersion: input.pipelineVersion,
        datasetConsensusHash: input.datasetConsensusHash.toLowerCase(),
        adapters: Object.fromEntries(roles.map(role => [role, input.adapterVersionHashes[role].toLowerCase()]))
    });
}

export async function createAdapterProvenance(input: AdapterProvenance): Promise<Readonly<AdapterProvenance>> {
    assertNonBlank(input.adapterId, "adapterId");
    assertNonBlank(input.roleId, "roleId");
    assertNonBlank(input.algorithmId, "algorithmId");
    assertNonBlank(input.algorithmVersion, "algorithmVersion");
    if (!SHA256_PATTERN.test(input.implementationHash) ||
        !SHA256_PATTERN.test(input.datasetConsensusHash) ||
        !SHA256_PATTERN.test(input.configHash)) {
        throw new Error("Adapter provenance implementation, dataset and config hashes must be SHA-256 digests.");
    }
    await computeAdapterVersionHash(input);
    const detached = canonicalizeResearchValue(input) as AdapterProvenance;
    return deepFreeze(detached);
}

function deepFreeze<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

export const REQUIRED_PIPELINE_ADAPTER_ROLES = Object.freeze([
    "buildContext",
    "runP3Measurements",
    "runNullValidation",
    "runWalkForwardValidation",
    "runConformalValidation"
] as const);

export interface DeterministicPipelineProvenance {
    readonly datasetConsensusHash: string;
    readonly adapters: readonly AdapterProvenance[];
    readonly pipelineRequestHash: string;
}

/**
 * Creates the canonical, immutable provenance envelope for one pipeline request.
 * Adapter roles are unique and sorted before the role-keyed request hash is made.
 */
export async function createDeterministicPipelineProvenance(input: {
    readonly pipelineVersion: string;
    readonly datasetConsensusHash: string;
    readonly adapters: readonly AdapterProvenance[];
}): Promise<Readonly<DeterministicPipelineProvenance>> {
    assertNonBlank(input.pipelineVersion, "pipelineVersion");
    if (!SHA256_PATTERN.test(input.datasetConsensusHash)) {
        throw new Error("datasetConsensusHash must be a SHA-256 digest.");
    }
    if (!Array.isArray(input.adapters) || input.adapters.length === 0) {
        throw new Error("At least one deterministic adapter provenance record is required.");
    }

    const roles = new Set<string>();
    const adapterIds = new Set<string>();
    const roleStreamKeys = new Set<string>();
    const derivedSeeds = new Set<number>();
    const adapterVersionHashes: Record<string, string> = Object.create(null) as Record<string, string>;
    const adapters: AdapterProvenance[] = [];
    for (const candidate of input.adapters) {
        const provenance = await createAdapterProvenance(candidate);
        if (provenance.datasetConsensusHash.toLowerCase() !== input.datasetConsensusHash.toLowerCase()) {
            throw new Error("Every adapter provenance record must reference the pipeline consensus dataset hash.");
        }
        if (roles.has(provenance.roleId)) {
            throw new Error("Duplicate deterministic adapter roleId is not allowed: " + provenance.roleId);
        }
        if (adapterIds.has(provenance.adapterId)) {
            throw new Error("Duplicate deterministic adapter adapterId is not allowed: " + provenance.adapterId);
        }
        if (roleStreamKeys.has(provenance.seedSpec.roleStreamKey)) {
            throw new Error("Deterministic adapter role stream keys must be unique.");
        }
        if (derivedSeeds.has(provenance.seedSpec.derivedSeedUint32)) {
            throw new Error("Deterministic adapter derived seeds must be unique within a pipeline.");
        }
        roles.add(provenance.roleId);
        adapterIds.add(provenance.adapterId);
        roleStreamKeys.add(provenance.seedSpec.roleStreamKey);
        derivedSeeds.add(provenance.seedSpec.derivedSeedUint32);
        adapterVersionHashes[provenance.roleId] = await computeAdapterVersionHash(provenance);
        adapters.push(provenance as AdapterProvenance);
    }

    adapters.sort((left, right) => left.roleId < right.roleId ? -1 : left.roleId > right.roleId ? 1 : 0);
    const pipelineRequestHash = await computePipelineRequestHash({
        pipelineVersion: input.pipelineVersion,
        datasetConsensusHash: input.datasetConsensusHash,
        adapterVersionHashes
    });
    return deepFreeze(canonicalizeResearchValue({
        datasetConsensusHash: input.datasetConsensusHash.toLowerCase(),
        adapters,
        pipelineRequestHash
    }) as DeterministicPipelineProvenance);
}

/** Recomputes all adapter and pipeline hashes; never trusts a stored request hash. */
export async function verifyDeterministicPipelineProvenance(input: {
    readonly pipelineVersion: string;
    readonly datasetConsensusHash: string;
    readonly provenance: DeterministicPipelineProvenance;
}): Promise<Readonly<DeterministicPipelineProvenance>> {
    if (!input.provenance || typeof input.provenance !== "object" ||
        typeof input.provenance.datasetConsensusHash !== "string" ||
        !SHA256_PATTERN.test(input.provenance.datasetConsensusHash) ||
        !SHA256_PATTERN.test(input.datasetConsensusHash)) {
        throw new Error("Deterministic provenance must contain valid consensus dataset SHA-256 hashes.");
    }
    if (input.provenance.datasetConsensusHash.toLowerCase() !== input.datasetConsensusHash.toLowerCase()) {
        throw new Error("Deterministic provenance dataset hash does not match the run dataset.");
    }
    if (typeof input.provenance.pipelineRequestHash !== "string" ||
        !SHA256_PATTERN.test(input.provenance.pipelineRequestHash)) {
        throw new Error("Deterministic provenance must contain a valid pipeline request SHA-256 hash.");
    }
    const verified = await createDeterministicPipelineProvenance({
        pipelineVersion: input.pipelineVersion,
        datasetConsensusHash: input.datasetConsensusHash,
        adapters: input.provenance.adapters
    });
    if (verified.pipelineRequestHash.toLowerCase() !== input.provenance.pipelineRequestHash.toLowerCase()) {
        throw new Error("Deterministic pipeline request hash does not match its adapter provenance.");
    }
    return verified;
}

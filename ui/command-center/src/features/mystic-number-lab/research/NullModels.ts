export interface ExchangeabilityDeclaration {
    readonly declared: boolean;
    readonly rationale: string;
}

export interface IidCategoricalPermutationInput {
    readonly observations: readonly string[];
    readonly replicates: number;
    readonly seed: string;
    readonly exchangeability: ExchangeabilityDeclaration;
}

export interface NullModelIdentity {
    readonly id: string;
    readonly version: string;
}

export interface IidCategoricalPermutationResult {
    readonly model: NullModelIdentity;
    readonly seed: string;
    readonly algorithm: "fisher-yates-xorshift32-v1";
    readonly replicates: string[][];
    readonly preservedProperties: readonly string[];
    readonly disruptedProperties: readonly string[];
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
}

const IID_CATEGORICAL_MODEL: NullModelIdentity = {
    id: "iid-categorical-permutation",
    version: "1.0.0"
};

const PRESERVED_PROPERTIES = [
    "observation-count",
    "categorical-marginal-counts"
] as const;

const DISRUPTED_PROPERTIES = ["original-observation-order"] as const;

const ASSUMPTIONS = [
    "Each observation is an exchangeable draw under the declared null.",
    "The observed categorical marginal counts are conditioned upon.",
    "No temporal, clustered, stratified or other dependence structure needs to be preserved."
] as const;

const LIMITATIONS = [
    "The sampler does not establish exchangeability; the caller must justify the declaration.",
    "This IID permutation is not appropriate when serial, clustered, stratified or other dependence must be retained.",
    "The seed-based generator is for reproducible research simulation, not cryptographic use."
] as const;

function validateInput(input: IidCategoricalPermutationInput): void {
    if (!input || !Array.isArray(input.observations) || input.observations.length < 2) {
        throw new Error("At least two observations are required.");
    }
    input.observations.forEach(value => {
        if (typeof value !== "string" || value.trim().length === 0) {
            throw new Error("Every observation must be a non-empty categorical string.");
        }
    });
    if (!Number.isSafeInteger(input.replicates) || input.replicates < 1 || input.replicates > 100_000) {
        throw new Error("replicates must be a positive safe integer no greater than 100000.");
    }
    if (typeof input.seed !== "string" || input.seed.trim().length === 0) {
        throw new Error("A non-empty seed is required.");
    }
    if (!input.exchangeability || input.exchangeability.declared !== true) {
        throw new Error("An explicit exchangeability declaration is required for IID permutation.");
    }
    if (typeof input.exchangeability.rationale !== "string" ||
        input.exchangeability.rationale.trim().length === 0) {
        throw new Error("An exchangeability rationale is required.");
    }
}

/** FNV-1a seed expansion; deterministic, non-cryptographic. */
function seedToUint32(seed: string): number {
    let hash = 0x811c9dc5;
    for (let index = 0; index < seed.length; index += 1) {
        hash ^= seed.charCodeAt(index);
        hash = Math.imul(hash, 0x01000193);
    }
    return hash >>> 0;
}

function createXorshift32(seed: number): () => number {
    let state = seed === 0 ? 0x6d2b79f5 : seed;
    return () => {
        state ^= state << 13;
        state ^= state >>> 17;
        state ^= state << 5;
        return (state >>> 0) / 0x1_0000_0000;
    };
}

function shuffledCopy<T>(values: readonly T[], random: () => number): T[] {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(random() * (index + 1));
        [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
}

/**
 * Generates IID categorical permutation surrogates conditional on the observed
 * marginal counts. The explicit caller declaration is a precondition, not a
 * statistical test of exchangeability or of the suitability of this null.
 */
export function generateIidCategoricalPermutationSurrogates(
    input: IidCategoricalPermutationInput
): IidCategoricalPermutationResult {
    validateInput(input);

    const random = createXorshift32(seedToUint32(input.seed));
    const replicates = Array.from(
        { length: input.replicates },
        () => shuffledCopy(input.observations, random)
    );

    return {
        model: { ...IID_CATEGORICAL_MODEL },
        seed: input.seed,
        algorithm: "fisher-yates-xorshift32-v1",
        replicates,
        preservedProperties: [...PRESERVED_PROPERTIES],
        disruptedProperties: [...DISRUPTED_PROPERTIES],
        assumptions: [...ASSUMPTIONS],
        limitations: [...LIMITATIONS]
    };
}

export interface DependenceDeclaration {
    readonly declared: boolean;
    readonly rationale: string;
}

export interface DependentSurrogateInput {
    readonly observations: readonly string[];
    readonly replicates: number;
    readonly seed: string;
    readonly dependence: DependenceDeclaration;
}

export interface CircularShiftReplicateMetadata {
    readonly offset: number;
    /** Zero-based index of the left observation at the artificial wrap-around seam. */
    readonly seamAfterIndex: number;
}

export interface CircularShiftBoundaryMetadata {
    readonly mode: "circular-wrap";
    readonly wrapAroundSeamCount: 1;
    /** The sampler cannot know whether a downstream metric is seam-sensitive. */
    readonly seamSensitivity: "metric-dependent";
    /** Seam exclusion or seam-aware evaluation must be performed by the metric adapter. */
    readonly seamHandling: "not-applied-by-sampler";
}

export interface CircularShiftResult {
    readonly model: NullModelIdentity;
    readonly seed: string;
    readonly algorithm: "circular-offset-xorshift32-v1";
    readonly replicates: string[][];
    readonly replicateMetadata: CircularShiftReplicateMetadata[];
    readonly boundary: CircularShiftBoundaryMetadata;
    readonly preservedProperties: readonly string[];
    readonly disruptedProperties: readonly string[];
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
}

export interface BlockPermutationInput extends DependentSurrogateInput {
    readonly blockLength: number;
}

export interface BlockPermutationResult {
    readonly model: NullModelIdentity;
    readonly seed: string;
    readonly algorithm: "fisher-yates-blocks-xorshift32-v1";
    readonly replicates: string[][];
    readonly blockLength: number;
    readonly preservedProperties: readonly string[];
    readonly disruptedProperties: readonly string[];
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
}

const DEPENDENT_LIMITATIONS = [
    "The sampler does not establish stationarity, dependence structure or block exchangeability; the caller must justify the declaration.",
    "Circular shifts change the absolute time origin and retain only the observed sequence's cyclic ordering.",
    "Block permutation assumes blocks of the specified length are exchangeable; it does not preserve dependence across block boundaries.",
    "These deterministic generators are for reproducible research simulation, not cryptographic use."
] as const;

function validateDependentInput(input: DependentSurrogateInput): void {
    if (!input || !Array.isArray(input.observations) || input.observations.length < 2) {
        throw new Error("At least two observations are required.");
    }
    input.observations.forEach(value => {
        if (typeof value !== "string" || value.trim().length === 0) {
            throw new Error("Every observation must be a non-empty categorical string.");
        }
    });
    if (!Number.isSafeInteger(input.replicates) || input.replicates < 1 || input.replicates > 100_000) {
        throw new Error("replicates must be a positive safe integer no greater than 100000.");
    }
    if (typeof input.seed !== "string" || input.seed.trim().length === 0) {
        throw new Error("A non-empty seed is required.");
    }
    if (!input.dependence || input.dependence.declared !== true) {
        throw new Error("An explicit dependence/exchangeability declaration is required.");
    }
    if (typeof input.dependence.rationale !== "string" || input.dependence.rationale.trim().length === 0) {
        throw new Error("A dependence rationale is required.");
    }
}

/** Circular rotation preserves cyclic order, not stationarity; suitability is caller-justified. */
export function generateCircularShiftSurrogates(
    input: DependentSurrogateInput
): CircularShiftResult {
    validateDependentInput(input);

    const random = createXorshift32(seedToUint32(input.seed));
    const length = input.observations.length;
    const replicateMetadata: CircularShiftReplicateMetadata[] = [];
    const replicates = Array.from({ length: input.replicates }, () => {
        const offset = 1 + Math.floor(random() * (length - 1));
        replicateMetadata.push({
            offset,
            seamAfterIndex: length - offset - 1
        });
        return [
            ...input.observations.slice(offset),
            ...input.observations.slice(0, offset)
        ];
    });

    return {
        model: { id: "circular-shift", version: "1.0.0" },
        seed: input.seed,
        algorithm: "circular-offset-xorshift32-v1",
        replicates,
        replicateMetadata,
        boundary: {
            mode: "circular-wrap",
            wrapAroundSeamCount: 1,
            seamSensitivity: "metric-dependent",
            seamHandling: "not-applied-by-sampler"
        },
        preservedProperties: [
            "observation-count",
            "categorical-marginal-counts",
            "cyclic-observation-order"
        ],
        disruptedProperties: ["absolute-time-origin", "original-linear-boundaries"],
        assumptions: [
            "The sequence can reasonably be treated as circular for the tested null.",
            "A non-zero circular offset is admissible under the declared null."
        ],
        limitations: [...DEPENDENT_LIMITATIONS]
    };
}

/** Permutes equal-length contiguous blocks; partial final blocks are rejected. */
export function generateBlockPermutationSurrogates(
    input: BlockPermutationInput
): BlockPermutationResult {
    validateDependentInput(input);

    const { blockLength, observations } = input;
    if (!Number.isSafeInteger(blockLength) ||
        blockLength < 2 ||
        blockLength >= observations.length ||
        observations.length % blockLength !== 0) {
        throw new Error("blockLength must be a safe integer >= 2, smaller than the series, and divide its length exactly.");
    }

    const blocks = Array.from(
        { length: observations.length / blockLength },
        (_, index) => observations.slice(index * blockLength, (index + 1) * blockLength)
    );
    const random = createXorshift32(seedToUint32(input.seed));
    const replicates = Array.from(
        { length: input.replicates },
        () => shuffledCopy(blocks, random).flat()
    );

    return {
        model: { id: "block-permutation", version: "1.0.0" },
        seed: input.seed,
        algorithm: "fisher-yates-blocks-xorshift32-v1",
        replicates,
        blockLength,
        preservedProperties: [
            "observation-count",
            "categorical-marginal-counts",
            "within-block-order",
            "block-composition"
        ],
        disruptedProperties: ["between-block-order", "original-block-positions"],
        assumptions: [
            "Contiguous blocks of the declared length are exchangeable under the tested null.",
            "Within-block order is meaningful and must be preserved.",
            "The observation count must be exactly divisible by blockLength."
        ],
        limitations: [...DEPENDENT_LIMITATIONS]
    };
}


export interface StationaryBootstrapInput extends DependentSurrogateInput {
    /** Expected geometric block length; restart probability is 1 / L. */
    readonly expectedBlockLength: number;
}

export interface StationaryBootstrapBoundaryMetadata {
    readonly mode: "circular-wrap";
    readonly wrapAroundSeamHandling: "block-starts-wrap-to-series-origin";
    readonly finalBlockHandling: "truncated-to-exact-observation-count";
}

export interface StationaryBootstrapResult {
    readonly model: NullModelIdentity;
    readonly seed: string;
    readonly algorithm: "stationary-geometric-blocks-circular-xorshift32-v1";
    readonly replicates: string[][];
    readonly expectedBlockLength: number;
    /** Actual sampled lengths per replicate; final block may be truncated. */
    readonly actualBlockLengths: number[][];
    readonly blockCount: number[];
    readonly boundary: StationaryBootstrapBoundaryMetadata;
    readonly preservedProperties: readonly string[];
    readonly disruptedProperties: readonly string[];
    readonly assumptions: readonly string[];
    readonly limitations: readonly string[];
}

/**
 * Politis–Romano-style stationary bootstrap for categorical sequences.
 * Blocks start at uniformly sampled circular positions and have geometric
 * lengths with mean expectedBlockLength. Each output is truncated to N.
 * This is a sampler, not a declaration that the resampling scheme is a valid
 * null for a particular hypothesis; callers must justify that use.
 */
export function generateStationaryBootstrapSurrogates(
    input: StationaryBootstrapInput
): StationaryBootstrapResult {
    validateDependentInput(input);
    const { observations, expectedBlockLength } = input;
    if (!Number.isFinite(expectedBlockLength) ||
        expectedBlockLength < 1 ||
        expectedBlockLength > observations.length) {
        throw new Error("expectedBlockLength must be finite and between 1 and the series length.");
    }

    const random = createXorshift32(seedToUint32(input.seed));
    const length = observations.length;
    const restartProbability = 1 / expectedBlockLength;
    const actualBlockLengths: number[][] = [];
    const blockCount: number[] = [];

    const replicates = Array.from({ length: input.replicates }, () => {
        const sample: string[] = [];
        const lengths: number[] = [];
        while (sample.length < length) {
            const start = Math.floor(random() * length);
            const remaining = length - sample.length;
            let blockLength = 1;
            while (blockLength < remaining && random() >= restartProbability) {
                blockLength += 1;
            }
            const actualLength = Math.min(blockLength, remaining);
            for (let index = 0; index < actualLength; index += 1) {
                sample.push(observations[(start + index) % length]);
            }
            lengths.push(actualLength);
        }
        actualBlockLengths.push(lengths);
        blockCount.push(lengths.length);
        return sample;
    });

    return {
        model: { id: "stationary-bootstrap", version: "1.0.0" },
        seed: input.seed,
        algorithm: "stationary-geometric-blocks-circular-xorshift32-v1",
        replicates,
        expectedBlockLength,
        actualBlockLengths,
        blockCount,
        boundary: {
            mode: "circular-wrap",
            wrapAroundSeamHandling: "block-starts-wrap-to-series-origin",
            finalBlockHandling: "truncated-to-exact-observation-count"
        },
        preservedProperties: [
            "observation-count",
            "within-block-order",
            "observed-categorical-support"
        ],
        disruptedProperties: [
            "original-observation-positions",
            "global-sequence-order",
            "dependence-beyond-resampled-blocks"
        ],
        assumptions: [
            "The series is sufficiently stationary for this resampling scheme under the declared rationale.",
            "Expected block length is specified by the caller and is not automatically estimated.",
            "Circular block starts are admissible under the caller's resampling assumptions."
        ],
        limitations: [
            "Bootstrap resampling does not automatically define a valid null hypothesis test; the caller must justify the scheme for the hypothesis.",
            "The sampler does not establish stationarity or dependence structure; the caller must justify the declaration.",
            "Geometric block lengths are random and may be truncated at the output length.",
            "Categorical marginal counts are not generally preserved exactly.",
            "The deterministic generator is for reproducible research simulation, not cryptographic use."
        ]
    };
}

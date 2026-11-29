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

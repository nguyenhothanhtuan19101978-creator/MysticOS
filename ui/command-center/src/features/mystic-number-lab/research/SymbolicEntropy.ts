/**
 * Descriptive empirical symbolic entropy estimators.
 *
 * All logarithms are base 2. These plug-in estimators are uncorrected and
 * therefore subject to finite-sample bias, especially for large blocks/history.
 * They are measurements, not significance tests or anomaly detectors.
 */
export const SYMBOLIC_ENTROPY_METHOD_VERSION = "1.0.0" as const;

export interface SymbolSequenceInput {
    readonly symbols: readonly string[];
    readonly alphabet: readonly string[];
}

export interface ShannonEntropyResult {
    readonly methodId: "empirical-shannon-entropy";
    readonly methodVersion: typeof SYMBOLIC_ENTROPY_METHOD_VERSION;
    readonly estimator: "empirical-plug-in";
    readonly unit: "bits-per-symbol";
    readonly entropyBits: number;
    readonly observationCount: number;
    readonly alphabet: readonly string[];
    readonly counts: Readonly<Record<string, number>>;
    readonly limitations: readonly string[];
}

export interface BlockEntropyInput extends SymbolSequenceInput {
    readonly blockLength: number;
    readonly overlap: boolean;
}

export interface BlockEntropyResult {
    readonly methodId: "empirical-block-entropy";
    readonly methodVersion: typeof SYMBOLIC_ENTROPY_METHOD_VERSION;
    readonly estimator: "empirical-plug-in";
    readonly unit: "bits-per-block";
    readonly entropyBits: number;
    readonly blockLength: number;
    readonly overlap: boolean;
    readonly blockCount: number;
    readonly blockCounts: Readonly<Record<string, number>>;
    readonly droppedSymbolCount: number;
    readonly boundaryPolicy: "drop-incomplete-block";
    readonly limitations: readonly string[];
}

export interface ConditionalEntropyInput extends SymbolSequenceInput {
    readonly historyLength: number;
}

export interface ConditionalEntropyResult {
    readonly methodId: "empirical-conditional-entropy";
    readonly methodVersion: typeof SYMBOLIC_ENTROPY_METHOD_VERSION;
    readonly estimator: "empirical-plug-in";
    readonly unit: "bits-per-next-symbol";
    readonly entropyBits: number;
    readonly historyLength: number;
    readonly transitionCount: number;
    readonly contextCounts: Readonly<Record<string, number>>;
    readonly boundaryPolicy: "drop-initial-history";
    readonly limitations: readonly string[];
}

const FINITE_SAMPLE_LIMITATIONS = [
    "Uncorrected empirical plug-in estimator; finite-sample bias is not corrected.",
    "Descriptive measurement only; no null model, significance test or anomaly threshold is applied."
] as const;

function validateSequence(input: SymbolSequenceInput): void {
    if (!Array.isArray(input.symbols) || input.symbols.length === 0) {
        throw new Error("Observation sequence must not be empty.");
    }
    if (!Array.isArray(input.alphabet) || input.alphabet.length === 0) {
        throw new Error("Declared alphabet must not be empty.");
    }
    const seen = new Set<string>();
    for (const symbol of input.alphabet) {
        if (typeof symbol !== "string" || symbol.length === 0) {
            throw new Error("Alphabet symbols must be non-empty strings.");
        }
        if (seen.has(symbol)) {
            throw new Error("Declared alphabet must not contain duplicate symbols.");
        }
        seen.add(symbol);
    }
    for (const symbol of input.symbols) {
        if (typeof symbol !== "string" || !seen.has(symbol)) {
            throw new Error("Observed symbol is not present in the declared alphabet.");
        }
    }
}

function entropyFromCounts(counts: Readonly<Record<string, number>>, total: number): number {
    if (total <= 0) {
        throw new Error("Entropy requires at least one observation.");
    }
    let entropy = 0;
    for (const count of Object.values(counts)) {
        if (count > 0) {
            const probability = count / total;
            entropy -= probability * Math.log2(probability);
        }
    }
    return entropy === 0 ? 0 : entropy;
}

function encodeSymbolTuple(symbols: readonly string[]): string {
    return symbols.every(symbol => symbol.length === 1)
        ? symbols.join("")
        : JSON.stringify(symbols);
}

function increment(counts: Record<string, number>, key: string): void {
    counts[key] = (counts[key] ?? 0) + 1;
}

export function calculateShannonEntropy(input: SymbolSequenceInput): ShannonEntropyResult {
    validateSequence(input);
    const counts: Record<string, number> = Object.fromEntries(input.alphabet.map(symbol => [symbol, 0]));
    for (const symbol of input.symbols) increment(counts, symbol);

    return {
        methodId: "empirical-shannon-entropy",
        methodVersion: SYMBOLIC_ENTROPY_METHOD_VERSION,
        estimator: "empirical-plug-in",
        unit: "bits-per-symbol",
        entropyBits: entropyFromCounts(counts, input.symbols.length),
        observationCount: input.symbols.length,
        alphabet: [...input.alphabet],
        counts,
        limitations: [...FINITE_SAMPLE_LIMITATIONS]
    };
}

export function calculateBlockEntropy(input: BlockEntropyInput): BlockEntropyResult {
    validateSequence(input);
    if (!Number.isInteger(input.blockLength) || input.blockLength < 1) {
        throw new Error("blockLength must be a positive integer.");
    }
    if (typeof input.overlap !== "boolean") {
        throw new Error("overlap must be explicitly true or false.");
    }
    if (input.symbols.length < input.blockLength) {
        throw new Error("Insufficient observations for the requested blockLength.");
    }

    const step = input.overlap ? 1 : input.blockLength;
    const counts: Record<string, number> = {};
    let blockCount = 0;
    for (let start = 0; start + input.blockLength <= input.symbols.length; start += step) {
        const key = encodeSymbolTuple(input.symbols.slice(start, start + input.blockLength));
        increment(counts, key);
        blockCount += 1;
    }
    const consumed = input.overlap
        ? input.symbols.length
        : blockCount * input.blockLength;

    return {
        methodId: "empirical-block-entropy",
        methodVersion: SYMBOLIC_ENTROPY_METHOD_VERSION,
        estimator: "empirical-plug-in",
        unit: "bits-per-block",
        entropyBits: entropyFromCounts(counts, blockCount),
        blockLength: input.blockLength,
        overlap: input.overlap,
        blockCount,
        blockCounts: counts,
        droppedSymbolCount: input.symbols.length - consumed,
        boundaryPolicy: "drop-incomplete-block",
        limitations: [
            ...FINITE_SAMPLE_LIMITATIONS,
            "Block labels concatenate symbol strings; callers should use unambiguous fixed-width or single-character symbol tokens."
        ]
    };
}

export function calculateConditionalEntropy(input: ConditionalEntropyInput): ConditionalEntropyResult {
    validateSequence(input);
    if (!Number.isInteger(input.historyLength) || input.historyLength < 1) {
        throw new Error("historyLength must be a positive integer.");
    }
    const transitionCount = input.symbols.length - input.historyLength;
    if (transitionCount < 1) {
        throw new Error("Insufficient observations for the requested historyLength.");
    }

    const contextNextCounts = new Map<string, Map<string, number>>();
    const contextCounts: Record<string, number> = {};
    for (let index = input.historyLength; index < input.symbols.length; index += 1) {
        const context = encodeSymbolTuple(input.symbols.slice(index - input.historyLength, index));
        const next = input.symbols[index];
        let nextCounts = contextNextCounts.get(context);
        if (!nextCounts) {
            nextCounts = new Map<string, number>();
            contextNextCounts.set(context, nextCounts);
        }
        nextCounts.set(next, (nextCounts.get(next) ?? 0) + 1);
        increment(contextCounts, context);
    }

    let weightedEntropy = 0;
    for (const [context, nextCounts] of contextNextCounts) {
        const counts = Object.fromEntries(nextCounts);
        const contextCount = contextCounts[context];
        weightedEntropy += (contextCount / transitionCount) * entropyFromCounts(counts, contextCount);
    }

    return {
        methodId: "empirical-conditional-entropy",
        methodVersion: SYMBOLIC_ENTROPY_METHOD_VERSION,
        estimator: "empirical-plug-in",
        unit: "bits-per-next-symbol",
        entropyBits: weightedEntropy === 0 ? 0 : weightedEntropy,
        historyLength: input.historyLength,
        transitionCount,
        contextCounts,
        boundaryPolicy: "drop-initial-history",
        limitations: [
            ...FINITE_SAMPLE_LIMITATIONS,
            "Only observed contexts contribute; unseen contexts have no empirical conditional estimate."
        ]
    };
}

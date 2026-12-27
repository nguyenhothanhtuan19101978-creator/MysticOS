import type {
  CooccurrenceGraphEdge,
  CooccurrenceGraphNode,
} from "../research/CooccurrenceGraph";
import type { P3CategoricalHMMMeasurement } from "../research/P3MeasurementAdapterContract";
import {
  I_CHING_TRIGRAMS,
  type IChing64ReadyResult,
} from "./IChing64HexagramEngine";

export const LAYERED_ENSEMBLE_SYMBOLS = Object.freeze(
  Array.from({ length: 100 }, (_, value) => String(value).padStart(2, "0")),
);

export const LAYERED_ENSEMBLE_CHANNELS = [
  "mssa",
  "hmm",
  "graph",
  "iching",
] as const;

export type LayeredEnsembleChannel = (typeof LAYERED_ENSEMBLE_CHANNELS)[number];

export interface LayeredEnsembleWeights {
  readonly mssa: number;
  readonly hmm: number;
  readonly graph: number;
  readonly iching: number;
}

export const DEFAULT_LAYERED_ENSEMBLE_WEIGHTS: LayeredEnsembleWeights =
  Object.freeze({
    mssa: 0.35,
    hmm: 0.3,
    graph: 0.35,
    iching: 0,
  });

export interface LayeredEnsembleScoreRow {
  readonly rank: number;
  readonly symbol: string;
  readonly score: number;
}

export interface NormalizedLayeredEnsembleWeights {
  readonly weights: LayeredEnsembleWeights;
  readonly totalWeight: number;
}

export interface LayeredEnsembleScoringInput {
  readonly mssaReconstruction?: readonly number[] | null;
  readonly hmmMeasurement?: P3CategoricalHMMMeasurement | null;
  readonly graphNodes?: readonly CooccurrenceGraphNode[] | null;
  readonly iching?: IChing64ReadyResult | null;
  readonly weights?: LayeredEnsembleWeights;
  readonly ichingEnabled?: boolean;
}

export interface LayeredEnsembleScoringResult {
  readonly ranked: readonly LayeredEnsembleScoreRow[];
  readonly normalizedWeights: LayeredEnsembleWeights;
  readonly weightTotal: number;
  readonly availableChannels: readonly LayeredEnsembleChannel[];
}

/**
 * Min-max normalization over the declared 100-symbol alphabet.
 * Constant or flat channels return zero for every symbol; they do not create
 * an artificial ranking.
 */
export function normalizeMinMaxScores(
  values: readonly number[] | null | undefined,
): readonly number[] | null {
  if (
    !Array.isArray(values) ||
    values.length !== LAYERED_ENSEMBLE_SYMBOLS.length ||
    values.some((value) => !Number.isFinite(value))
  ) {
    return null;
  }

  let minimum = Number.POSITIVE_INFINITY;
  let maximum = Number.NEGATIVE_INFINITY;

  for (const value of values) {
    minimum = Math.min(minimum, value);
    maximum = Math.max(maximum, value);
  }

  const range = maximum - minimum;
  if (!Number.isFinite(range) || range <= 1e-12) {
    return Object.freeze(values.map(() => 0));
  }

  return Object.freeze(
    values.map((value) => Math.min(1, Math.max(0, (value - minimum) / range))),
  );
}

/** Normalize only the channels which actually have a valid source vector. */
export function normalizeLayeredEnsembleWeights(
  weights: LayeredEnsembleWeights,
  availableChannels: readonly LayeredEnsembleChannel[],
): NormalizedLayeredEnsembleWeights {
  for (const channel of LAYERED_ENSEMBLE_CHANNELS) {
    const value = weights[channel];
    if (!Number.isFinite(value) || value < 0 || value > 1) {
      throw new RangeError(
        "Ensemble weight " + channel + " must be in [0, 1].",
      );
    }
  }

  const available = new Set(availableChannels);
  const activeTotal = LAYERED_ENSEMBLE_CHANNELS.reduce(
    (total, channel) => total + (available.has(channel) ? weights[channel] : 0),
    0,
  );

  const normalized: LayeredEnsembleWeights = {
    mssa:
      available.has("mssa") && activeTotal > 0 ? weights.mssa / activeTotal : 0,
    hmm:
      available.has("hmm") && activeTotal > 0 ? weights.hmm / activeTotal : 0,
    graph:
      available.has("graph") && activeTotal > 0
        ? weights.graph / activeTotal
        : 0,
    iching:
      available.has("iching") && activeTotal > 0
        ? weights.iching / activeTotal
        : 0,
  };

  const totalWeight =
    normalized.mssa + normalized.hmm + normalized.graph + normalized.iching;

  return Object.freeze({
    weights: Object.freeze(normalized),
    totalWeight: activeTotal > 0 ? totalWeight : 0,
  });
}

function validDistribution(
  values: readonly number[] | undefined,
  expectedLength: number,
): values is readonly number[] {
  if (
    !Array.isArray(values) ||
    values.length !== expectedLength ||
    values.some((value) => !Number.isFinite(value) || value < 0)
  ) {
    return false;
  }

  const total = values.reduce((sum, value) => sum + value, 0);
  return Number.isFinite(total) && Math.abs(total - 1) <= 1e-8;
}

/**
 * One-step conditional symbol profile from the final posterior state,
 * externally specified transition matrix and emission matrix.
 * This is a research feature, not an independently validated lottery forecast.
 */
export function deriveHmmNextSymbolProfile(
  measurement: P3CategoricalHMMMeasurement | null | undefined,
): readonly number[] | null {
  if (!measurement || measurement.parameterSource !== "externally-specified") {
    return null;
  }

  const stateCount = measurement.inference?.stateCount;
  const posteriorRows = measurement.inference?.posteriorProbabilities;
  const parameters = measurement.parameters;

  if (
    !Number.isSafeInteger(stateCount) ||
    stateCount < 2 ||
    !Array.isArray(posteriorRows) ||
    posteriorRows.length === 0 ||
    !parameters ||
    !Array.isArray(parameters.transitionMatrix) ||
    !Array.isArray(parameters.emissionMatrix) ||
    parameters.transitionMatrix.length !== stateCount ||
    parameters.emissionMatrix.length !== stateCount
  ) {
    return null;
  }

  const finalPosterior = posteriorRows[posteriorRows.length - 1];
  if (!validDistribution(finalPosterior, stateCount)) return null;

  if (
    parameters.transitionMatrix.some(
      (row) => !validDistribution(row, stateCount),
    ) ||
    parameters.emissionMatrix.some((row) => !validDistribution(row, 100))
  ) {
    return null;
  }

  const nextStateProbabilities = Array.from({ length: stateCount }, () => 0);

  for (let previous = 0; previous < stateCount; previous += 1) {
    for (let next = 0; next < stateCount; next += 1) {
      nextStateProbabilities[next] =
        nextStateProbabilities[next]! +
        finalPosterior[previous]! *
          parameters.transitionMatrix[previous]![next]!;
    }
  }

  const symbolProbabilities = Array.from({ length: 100 }, () => 0);

  for (let state = 0; state < stateCount; state += 1) {
    for (let symbol = 0; symbol < 100; symbol += 1) {
      symbolProbabilities[symbol] =
        symbolProbabilities[symbol]! +
        nextStateProbabilities[state]! *
          parameters.emissionMatrix[state]![symbol]!;
    }
  }

  const total = symbolProbabilities.reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(total) || total <= 0) return null;

  return Object.freeze(symbolProbabilities.map((value) => value / total));
}

function graphStrengthVector(
  nodes: readonly CooccurrenceGraphNode[] | null | undefined,
): readonly number[] | null {
  if (!Array.isArray(nodes) || nodes.length === 0) return null;

  const bySymbol = new Map<string, number>();

  for (const node of nodes) {
    if (
      !/^\d{2}$/.test(node.symbol) ||
      !Number.isFinite(node.strength) ||
      node.strength < 0 ||
      bySymbol.has(node.symbol)
    ) {
      return null;
    }
    bySymbol.set(node.symbol, node.strength);
  }

  return normalizeMinMaxScores(
    LAYERED_ENSEMBLE_SYMBOLS.map((symbol) => bySymbol.get(symbol) ?? 0),
  );
}

function hammingSimilarity(left: string, right: string): number {
  if (left.length !== 6 || right.length !== 6) return 0;

  let distance = 0;
  for (let index = 0; index < 6; index += 1) {
    if (left[index] !== right[index]) distance += 1;
  }

  return 1 - distance / 6;
}

/**
 * UI-only I-Ching reference mapping v1:
 * - tens digit selects the upper trigram by digit modulo 8;
 * - units digit selects the lower trigram by digit modulo 8;
 * - score is maximum six-line Hamming similarity to the existing primary
 *   or changed hexagram.
 * This is a transparent display convention, not a traditional casting rule.
 */
export function buildIChingReferenceScores(
  derivation: IChing64ReadyResult | null | undefined,
): readonly number[] | null {
  if (!derivation || derivation.status !== "ready") return null;

  const rawScores = LAYERED_ENSEMBLE_SYMBOLS.map((symbol) => {
    const upper = I_CHING_TRIGRAMS[Number(symbol[0]) % 8];
    const lower = I_CHING_TRIGRAMS[Number(symbol[1]) % 8];

    if (!upper || !lower) return Number.NaN;

    const candidateBits = lower.lineBitsBottomToTop + upper.lineBitsBottomToTop;

    return Math.max(
      hammingSimilarity(candidateBits, derivation.primary.lineBitsBottomToTop),
      hammingSimilarity(candidateBits, derivation.changed.lineBitsBottomToTop),
    );
  });

  return normalizeMinMaxScores(rawScores);
}

export function buildLayeredEnsembleScores(
  input: LayeredEnsembleScoringInput,
): LayeredEnsembleScoringResult {
  const channelScores: Record<
    LayeredEnsembleChannel,
    readonly number[] | null
  > = {
    mssa: normalizeMinMaxScores(input.mssaReconstruction),
    hmm: normalizeMinMaxScores(
      deriveHmmNextSymbolProfile(input.hmmMeasurement),
    ),
    graph: graphStrengthVector(input.graphNodes),
    iching: buildIChingReferenceScores(input.iching),
  };

  const availableChannels = LAYERED_ENSEMBLE_CHANNELS.filter(
    (channel) => channelScores[channel] !== null,
  );

  const requestedWeights = input.weights ?? DEFAULT_LAYERED_ENSEMBLE_WEIGHTS;
  const effectiveWeights: LayeredEnsembleWeights = {
    ...requestedWeights,
    iching: input.ichingEnabled === true ? requestedWeights.iching : 0,
  };

  const normalized = normalizeLayeredEnsembleWeights(
    effectiveWeights,
    availableChannels,
  );

  if (normalized.totalWeight <= 0) {
    return Object.freeze({
      ranked: Object.freeze([]),
      normalizedWeights: normalized.weights,
      weightTotal: 0,
      availableChannels: Object.freeze(availableChannels),
    });
  }

  const unordered = LAYERED_ENSEMBLE_SYMBOLS.map((symbol, index) => {
    let score = 0;

    for (const channel of LAYERED_ENSEMBLE_CHANNELS) {
      const channelVector = channelScores[channel];
      if (!channelVector) continue;
      score += normalized.weights[channel] * (channelVector[index] ?? 0);
    }

    return {
      symbol,
      score: Math.min(1, Math.max(0, score)),
    };
  });

  unordered.sort(
    (left, right) =>
      right.score - left.score || left.symbol.localeCompare(right.symbol),
  );

  const ranked = unordered.map((row, index) => ({
    rank: index + 1,
    symbol: row.symbol,
    score: row.score,
  }));

  return Object.freeze({
    ranked: Object.freeze(ranked),
    normalizedWeights: normalized.weights,
    weightTotal: normalized.totalWeight,
    availableChannels: Object.freeze(availableChannels),
  });
}

/** Song thủ is selected only from a real distinct-symbol Graph edge. */
export function selectStrongestGraphPair(
  edges: readonly CooccurrenceGraphEdge[] | null | undefined,
): {
  readonly numbers: readonly [string, string];
  readonly weight: number;
  readonly normalizedWeight: number;
} | null {
  if (!Array.isArray(edges)) return null;

  const candidates = edges
    .filter(
      (edge) =>
        /^\d{2}$/.test(edge.source) &&
        /^\d{2}$/.test(edge.target) &&
        edge.source !== edge.target &&
        Number.isSafeInteger(edge.weight) &&
        edge.weight > 0 &&
        Number.isFinite(edge.normalizedWeight) &&
        edge.normalizedWeight > 0 &&
        edge.normalizedWeight <= 1,
    )
    .slice()
    .sort(
      (left, right) =>
        right.normalizedWeight - left.normalizedWeight ||
        right.weight - left.weight ||
        left.source.localeCompare(right.source) ||
        left.target.localeCompare(right.target),
    );

  const strongest = candidates[0];
  if (!strongest) return null;

  return Object.freeze({
    numbers: Object.freeze([strongest.source, strongest.target]) as readonly [
      string,
      string,
    ],
    weight: strongest.weight,
    normalizedWeight: strongest.normalizedWeight,
  });
}

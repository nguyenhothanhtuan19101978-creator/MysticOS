import type { CompositeStructuralIndexV1Result } from "./CompositeStructuralIndexV1";
import {
  CATEGORICAL_SYMBOL_COUNT,
  type CategoricalHMMDecodeResult,
  type CategoricalHMMInferenceResult,
  type CategoricalHMMParameters,
} from "./CategoricalHMM";
import type { ConsensusTierSeries } from "./ConsensusTierSeries";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";
import type {
  GenericStructuralResearchContext,
  RegionalStructuralResearchContext,
} from "./StructuralResearchContext";
import type { TirV0Result } from "./TirV0";
import type { MSSAResult } from "./MultiChannelSingularSpectrumAnalysis";
import type { CooccurrenceGraphResult } from "./CooccurrenceGraph";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

export type P3MeasurementContext =
  GenericStructuralResearchContext | RegionalStructuralResearchContext;

export interface P3MeasurementWindow {
  readonly unit: "eligible-draws";
  readonly startInclusive: number;
  readonly endExclusive: number;
}

export interface P3MeasurementProvenance {
  readonly datasetContentHash: string;
  readonly scopeId: string;
  readonly window: P3MeasurementWindow;
}

export interface P3CategoricalHMMMeasurement {
  readonly stationId: string;
  readonly tierId: string;
  /** Explicitly supplied parameter set; this contract does not claim to train an HMM. */
  readonly parameterSource: "externally-specified";
  readonly parameterSetId: string;
  readonly parameterSetVersion: string;
  /** SHA-256 of the exact externally supplied initial, transition and emission parameters. */
  readonly parameterSetHash: string;
  /** Exact parameter matrices are retained in the immutable P3 artifact for reproducibility. */
  readonly parameters: CategoricalHMMParameters;
  readonly inference: CategoricalHMMInferenceResult;
  readonly decoding: CategoricalHMMDecodeResult;
  readonly provenance: P3MeasurementProvenance;
}

export interface P3CategoricalCSIMeasurement {
  readonly stationId: string;
  readonly tierId: string;
  readonly result: CompositeStructuralIndexV1Result;
  readonly provenance: P3MeasurementProvenance;
}

export interface P3CategoricalMSSAMeasurement {
  readonly stationId: string;
  readonly tierId: string;
  readonly result: MSSAResult;
  readonly provenance: P3MeasurementProvenance;
}

export interface P3CategoricalCooccurrenceGraphMeasurement {
  readonly stationId: string;
  readonly tierId: string;
  readonly result: CooccurrenceGraphResult;
  readonly provenance: P3MeasurementProvenance;
}

export interface P3MeasurementAdapterBundle {
  /** One independent CSI result for every station/tier sequence; never pool tiers. */
  readonly csi: readonly P3CategoricalCSIMeasurement[];
  readonly tir: TirV0Result;
  /** One independent HMM result per station/tier sequence; never concatenate tiers. */
  readonly hmm: readonly P3CategoricalHMMMeasurement[];
  /** One independent categorical MSSA reconstruction for every station/tier stream. */
  readonly mssa?: readonly P3CategoricalMSSAMeasurement[];
  /** Exact node/edge outputs already produced by the P3 Co-occurrence Graph module. */
  readonly cooccurrenceGraph?: readonly P3CategoricalCooccurrenceGraphMeasurement[];
  readonly limitations: readonly string[];
}

export interface P3MeasurementAdapterInput {
  readonly dataset: ResearchPipelineDataset;
  readonly context: P3MeasurementContext;
  readonly tierSeries: readonly ConsensusTierSeries[];
}

export interface P3MeasurementAdapter {
  readonly adapterId: string;
  readonly adapterVersion: string;
  readonly run: (
    input: P3MeasurementAdapterInput,
  ) => P3MeasurementAdapterBundle | Promise<P3MeasurementAdapterBundle>;
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(field + " must be a non-empty string.");
  }
}

function canonical(value: unknown): string {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return (
      "{" +
      Object.keys(record)
        .sort()
        .map((key) => JSON.stringify(key) + ":" + canonical(record[key]))
        .join(",") +
      "}"
    );
  }
  return JSON.stringify(value) ?? "undefined";
}

export function getP3ResearchScopeId(context: P3MeasurementContext): string {
  return context.domain === "generic"
    ? [
        "generic",
        context.scope.lotteryTypeId,
        context.scope.regionId,
        "v" + context.scope.definitionVersion,
      ].join(":")
    : [
        "regional",
        context.scope.lotteryTypeId,
        context.scope.issuerId,
        context.scope.issuanceId,
        context.scope.regionId,
        context.scope.definitionVersion,
        context.scope.stationId,
        [...context.scope.tierIds].sort().join(","),
      ].join(":");
}

function validateProvenance(
  provenance: P3MeasurementProvenance,
  context: P3MeasurementContext,
  field: string,
): void {
  if (
    !provenance ||
    provenance.datasetContentHash !== context.datasetIdentity.contentHash ||
    provenance.scopeId !== getP3ResearchScopeId(context) ||
    !provenance.window ||
    provenance.window.unit !== "eligible-draws" ||
    provenance.window.startInclusive !== context.window.startInclusive ||
    provenance.window.endExclusive !== context.window.endExclusive
  ) {
    throw new Error(
      field + " provenance does not match the P3 research context.",
    );
  }
}

function validateProbabilityDistribution(
  values: readonly number[],
  expectedLength: number,
  field: string,
): void {
  if (
    !Array.isArray(values) ||
    values.length !== expectedLength ||
    values.some((value) => !Number.isFinite(value) || value < 0)
  ) {
    throw new Error(
      field + " must contain the expected finite non-negative probabilities.",
    );
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(total) || Math.abs(total - 1) > 1e-8) {
    throw new Error(field + " must sum to 1.");
  }
}

function validateCsi(
  measurement: P3CategoricalCSIMeasurement,
  context: P3MeasurementContext,
  knownSeries: ReadonlyMap<
    string,
    {
      series: ConsensusTierSeries;
      expectedObservationCount: number;
      expectedSymbols: readonly string[];
    }
  >,
  seenSeries: Set<string>,
): void {
  if (!measurement)
    throw new Error("A station/tier CSI measurement is required.");
  requireText(measurement.stationId, "CSI stationId");
  requireText(measurement.tierId, "CSI tierId");
  const key = JSON.stringify([measurement.stationId, measurement.tierId]);
  if (seenSeries.has(key))
    throw new Error(
      "P3 CSI bundle contains a duplicate station/tier sequence.",
    );
  seenSeries.add(key);
  if (!knownSeries.has(key)) {
    throw new Error(
      "CSI measurement must reference one supplied station/tier sequence.",
    );
  }
  validateProvenance(measurement.provenance, context, "CSI");
  const result = measurement.result;
  if (
    !result ||
    result.methodId !== "composite-structural-index-v1" ||
    result.methodVersion !== "1.0.0" ||
    !result.datasetIdentity ||
    result.domain !== context.domain ||
    result.datasetIdentity.contentHash !==
      context.datasetIdentity.contentHash ||
    result.researchStage !== "descriptive_measurement" ||
    canonical(result.scope) !== canonical(context.scope) ||
    canonical(result.window) !== canonical(context.window)
  ) {
    throw new Error(
      "CSI result identity, scope, stage or window does not match the P3 context.",
    );
  }
  const selectedSeries = knownSeries.get(key);
  if (!selectedSeries) {
    throw new Error(
      "CSI measurement must reference one supplied station/tier sequence.",
    );
  }
  const entropy = result.componentVector?.symbolicEntropy;
  const graph = result.componentVector?.graphTopology;
  if (
    entropy &&
    (entropy.methodId !== "empirical-shannon-entropy" ||
      entropy.methodVersion !== "1.0.0" ||
      entropy.sampleSize !== selectedSeries.expectedObservationCount)
  ) {
    throw new Error(
      "CSI entropy component sample size must match its exact station/tier draw window.",
    );
  }
  if (
    graph &&
    (graph.methodId !== "same-draw-undirected-weighted-cooccurrence" ||
      graph.methodVersion !== "1.0.0" ||
      graph.sampleSize !== context.windowObservationCount)
  ) {
    throw new Error(
      "CSI graph component sample size must match the exact selected draw window.",
    );
  }
  if (entropy)
    validateProvenance(entropy.provenance, context, "CSI entropy component");
  if (graph)
    validateProvenance(graph.provenance, context, "CSI graph component");
  if (result.status !== "provisional" && result.status !== "deferred") {
    throw new Error("CSI status must be provisional or deferred.");
  }
  if (result.status === "provisional") {
    if (
      !entropy ||
      !graph ||
      !Number.isFinite(result.score) ||
      (result.score as number) < 0 ||
      (result.score as number) > 1
    ) {
      throw new Error(
        "A provisional CSI result must contain both valid station/tier components and a finite score within [0, 1].",
      );
    }
  } else if (result.score !== null) {
    throw new Error("A deferred CSI result must not contain a score.");
  }
}

function validateTir(
  result: TirV0Result,
  _context: P3MeasurementContext,
): void {
  void _context;
  if (
    !result ||
    result.methodId !== "topological-information-resonance" ||
    result.methodVersion !== "0.1.0"
  ) {
    throw new Error("TIR result must identify the supported TIR v0 method.");
  }
  // TIR v0 standardizes lens values against null distributions. Null generation
  // and inferential validation are later-stage work, so P3 must retain it unscored.
  if (
    result.status !== "not_scored" ||
    result.provenance !== undefined ||
    result.compositeScore !== undefined ||
    result.dominantLens !== undefined ||
    result.lensScores !== undefined ||
    result.gatePassed !== false
  ) {
    throw new Error(
      "TIR v0 must remain not_scored in the P3 descriptive-measurement stage and strictly unscored; scores, lens rankings and null-standardized provenance belong to a later validation stage.",
    );
  }
}
function validateMssa(
  measurement: P3CategoricalMSSAMeasurement,
  context: P3MeasurementContext,
  knownSeries: ReadonlyMap<
    string,
    {
      series: ConsensusTierSeries;
      expectedObservationCount: number;
      expectedSymbols: readonly string[];
    }
  >,
  seenSeries: Set<string>,
): void {
  if (!measurement)
    throw new Error("A station/tier MSSA measurement is required.");
  requireText(measurement.stationId, "MSSA stationId");
  requireText(measurement.tierId, "MSSA tierId");
  const key = JSON.stringify([measurement.stationId, measurement.tierId]);
  if (seenSeries.has(key))
    throw new Error(
      "P3 MSSA bundle contains a duplicate station/tier sequence.",
    );
  seenSeries.add(key);
  const selected = knownSeries.get(key);
  if (!selected)
    throw new Error(
      "MSSA measurement must reference one supplied station/tier sequence.",
    );
  validateProvenance(measurement.provenance, context, "MSSA");
  const result = measurement.result;
  if (
    !result ||
    result.methodId !== "multi-channel-singular-spectrum-analysis" ||
    result.methodVersion !== "1.0.0" ||
    result.observationCount !== selected.expectedObservationCount ||
    result.channelCount !== 100 ||
    !Number.isSafeInteger(result.windowLength) ||
    result.windowLength < 2 ||
    result.windowLength > Math.floor(result.observationCount / 2) ||
    result.trajectoryColumnCount !==
      result.observationCount - result.windowLength + 1 ||
    !Number.isSafeInteger(result.componentCount) ||
    result.componentCount < 1 ||
    result.componentCount > result.trajectoryColumnCount ||
    !Array.isArray(result.eigenvalues) ||
    result.eigenvalues.length !== result.componentCount ||
    result.eigenvalues.some((value) => !Number.isFinite(value) || value < 0) ||
    !Array.isArray(result.explainedEnergy) ||
    result.explainedEnergy.length !== result.componentCount ||
    result.explainedEnergy.some(
      (value) => !Number.isFinite(value) || value < 0 || value > 1,
    ) ||
    !Number.isFinite(result.retainedEnergy) ||
    result.retainedEnergy <= 0 ||
    result.retainedEnergy > 1 + 1e-8 ||
    !Array.isArray(result.reconstruction) ||
    result.reconstruction.length !== result.observationCount ||
    result.reconstruction.some(
      (row) =>
        !Array.isArray(row) ||
        row.length !== 100 ||
        row.some((value) => !Number.isFinite(value)),
    ) ||
    !Array.isArray(result.limitations) ||
    result.limitations.length === 0
  ) {
    throw new Error(
      "MSSA output must contain a finite, correctly shaped 100-channel reconstruction for its exact station/tier sequence.",
    );
  }
}

function validateHmm(
  measurement: P3CategoricalHMMMeasurement,
  context: P3MeasurementContext,
  dataset: ResearchPipelineDataset,
  knownSeries: ReadonlyMap<
    string,
    {
      series: ConsensusTierSeries;
      expectedObservationCount: number;
      expectedSymbols: readonly string[];
    }
  >,
  seenSeries: Set<string>,
): void {
  if (!measurement || measurement.parameterSource !== "externally-specified") {
    throw new Error(
      "HMM measurement must declare externally specified parameters; this adapter does not train models.",
    );
  }
  requireText(measurement.stationId, "HMM stationId");
  requireText(measurement.tierId, "HMM tierId");
  requireText(measurement.parameterSetId, "HMM parameterSetId");
  requireText(measurement.parameterSetVersion, "HMM parameterSetVersion");
  if (!SHA256_PATTERN.test(measurement.parameterSetHash)) {
    throw new Error(
      "HMM parameterSetHash must identify the exact externally supplied parameter matrix with SHA-256.",
    );
  }
  if (
    context.domain === "regional" &&
    (measurement.stationId !== context.scope.stationId ||
      !context.scope.tierIds.includes(measurement.tierId))
  ) {
    throw new Error(
      "HMM station/tier identity is outside the declared regional research scope.",
    );
  }
  const key = JSON.stringify([measurement.stationId, measurement.tierId]);
  if (seenSeries.has(key))
    throw new Error(
      "P3 HMM bundle contains a duplicate station/tier sequence.",
    );
  seenSeries.add(key);

  const selected = knownSeries.get(key);
  if (!selected || selected.series.datasetContentHash !== dataset.contentHash) {
    throw new Error(
      "HMM measurement must reference one verified station/tier sequence from the supplied dataset.",
    );
  }
  const expectedObservationCount = selected.expectedObservationCount;
  validateProvenance(measurement.provenance, context, "HMM");

  const { inference, decoding } = measurement;
  if (
    !inference ||
    !decoding ||
    inference.algorithm !== "categorical-hmm-forward-viterbi-v2" ||
    decoding.algorithm !== inference.algorithm ||
    inference.evaluationId !== decoding.evaluationId ||
    inference.version !== decoding.version ||
    !Number.isSafeInteger(inference.stateCount) ||
    inference.stateCount < 2 ||
    inference.stateCount !== decoding.stateCount ||
    inference.observationCount !== expectedObservationCount ||
    !Array.isArray(decoding.statePath) ||
    decoding.statePath.length !== expectedObservationCount ||
    !Array.isArray(inference.filteredProbabilities) ||
    inference.filteredProbabilities.length !== expectedObservationCount ||
    !Array.isArray(inference.posteriorProbabilities) ||
    inference.posteriorProbabilities.length !== expectedObservationCount ||
    decoding.statePath.some(
      (state) =>
        !Number.isSafeInteger(state) ||
        state < 0 ||
        state >= inference.stateCount,
    ) ||
    !Number.isFinite(inference.logLikelihood) ||
    !Number.isFinite(decoding.pathLogProbability)
  ) {
    throw new Error(
      "HMM inference and decoding outputs must agree with the source tier-series length and model identity.",
    );
  }
  const parameters = measurement.parameters;
  if (
    !parameters ||
    !Array.isArray(parameters.initialProbabilities) ||
    !Array.isArray(parameters.transitionMatrix) ||
    parameters.transitionMatrix.length !== inference.stateCount ||
    !Array.isArray(parameters.emissionMatrix) ||
    parameters.emissionMatrix.length !== inference.stateCount
  ) {
    throw new Error(
      "P3 HMM measurement must retain the exact initial, transition and emission parameter matrices.",
    );
  }
  validateProbabilityDistribution(
    parameters.initialProbabilities,
    inference.stateCount,
    "HMM initial probabilities",
  );
  parameters.transitionMatrix.forEach((row, index) =>
    validateProbabilityDistribution(
      row,
      inference.stateCount,
      "HMM transition row " + index,
    ),
  );
  parameters.emissionMatrix.forEach((row, index) =>
    validateProbabilityDistribution(
      row,
      CATEGORICAL_SYMBOL_COUNT,
      "HMM emission row " + index,
    ),
  );
  for (const row of [
    ...inference.filteredProbabilities,
    ...inference.posteriorProbabilities,
  ]) {
    if (
      row.length !== inference.stateCount ||
      row.some((value) => !Number.isFinite(value) || value < 0 || value > 1) ||
      Math.abs(row.reduce((sum, value) => sum + value, 0) - 1) > 1e-8
    ) {
      throw new Error(
        "HMM probability rows must be valid normalized state distributions.",
      );
    }
  }
}

function validateCooccurrenceGraph(
  measurement: P3CategoricalCooccurrenceGraphMeasurement,
  context: P3MeasurementContext,
  knownSeries: ReadonlyMap<
    string,
    {
      series: ConsensusTierSeries;
      expectedObservationCount: number;
      expectedSymbols: readonly string[];
    }
  >,
  seenSeries: Set<string>,
): void {
  if (!measurement) {
    throw new Error(
      "A station/tier Co-occurrence Graph measurement is required.",
    );
  }
  requireText(measurement.stationId, "Co-occurrence Graph stationId");
  requireText(measurement.tierId, "Co-occurrence Graph tierId");

  const key = JSON.stringify([measurement.stationId, measurement.tierId]);
  if (seenSeries.has(key)) {
    throw new Error(
      "P3 Co-occurrence Graph bundle contains a duplicate station/tier sequence.",
    );
  }
  seenSeries.add(key);

  const selected = knownSeries.get(key);
  if (!selected) {
    throw new Error(
      "Co-occurrence Graph measurement must reference one supplied station/tier sequence.",
    );
  }

  validateProvenance(measurement.provenance, context, "Co-occurrence Graph");

  const result = measurement.result;
  const expectedDrawCount =
    context.window.endExclusive - context.window.startInclusive;

  if (
    !result ||
    result.methodId !== "same-draw-undirected-weighted-cooccurrence" ||
    result.methodVersion !== "1.0.0" ||
    result.scopeId !== getP3ResearchScopeId(context) ||
    result.eligibleDrawCount !== expectedDrawCount ||
    result.edgeWeightDenominator !== expectedDrawCount ||
    !Array.isArray(result.nodes) ||
    result.nodes.length === 0 ||
    !Array.isArray(result.edges) ||
    !Array.isArray(result.limitations) ||
    result.limitations.length === 0 ||
    !Number.isFinite(result.averageLocalClusteringCoefficient) ||
    result.averageLocalClusteringCoefficient < 0 ||
    result.averageLocalClusteringCoefficient > 1
  ) {
    throw new Error(
      "Co-occurrence Graph method, scope, window or topology is invalid.",
    );
  }

  const expectedSymbols = new Set(selected.expectedSymbols);
  const nodeSymbols = new Set<string>();
  const neighbors = new Map<string, Set<string>>();
  const strengths = new Map<string, number>();

  for (const node of result.nodes) {
    if (
      !node ||
      typeof node.symbol !== "string" ||
      !/^\d{2}$/.test(node.symbol) ||
      !expectedSymbols.has(node.symbol) ||
      nodeSymbols.has(node.symbol) ||
      !Number.isSafeInteger(node.degree) ||
      node.degree < 0 ||
      !Number.isFinite(node.strength) ||
      node.strength < 0 ||
      !Number.isFinite(node.localClusteringCoefficient) ||
      node.localClusteringCoefficient < 0 ||
      node.localClusteringCoefficient > 1
    ) {
      throw new Error(
        "Co-occurrence Graph contains an invalid or out-of-scope node.",
      );
    }

    nodeSymbols.add(node.symbol);
    neighbors.set(node.symbol, new Set<string>());
    strengths.set(node.symbol, 0);
  }

  if (
    nodeSymbols.size !== expectedSymbols.size ||
    [...expectedSymbols].some((symbol) => !nodeSymbols.has(symbol))
  ) {
    throw new Error(
      "Co-occurrence Graph node universe does not match the exact tier series.",
    );
  }

  const seenEdges = new Set<string>();

  for (const edge of result.edges) {
    if (
      !edge ||
      edge.source === edge.target ||
      !nodeSymbols.has(edge.source) ||
      !nodeSymbols.has(edge.target) ||
      !Number.isSafeInteger(edge.weight) ||
      edge.weight < 1 ||
      edge.weight > expectedDrawCount ||
      !Number.isFinite(edge.normalizedWeight) ||
      edge.normalizedWeight < 0 ||
      edge.normalizedWeight > 1 ||
      Math.abs(edge.normalizedWeight - edge.weight / expectedDrawCount) > 1e-12
    ) {
      throw new Error(
        "Co-occurrence Graph contains an invalid edge or weight denominator.",
      );
    }

    const pair = [edge.source, edge.target].sort();
    const edgeKey = JSON.stringify(pair);
    if (seenEdges.has(edgeKey)) {
      throw new Error(
        "Co-occurrence Graph contains a duplicate undirected edge.",
      );
    }
    seenEdges.add(edgeKey);

    neighbors.get(edge.source)?.add(edge.target);
    neighbors.get(edge.target)?.add(edge.source);
    strengths.set(edge.source, (strengths.get(edge.source) ?? 0) + edge.weight);
    strengths.set(edge.target, (strengths.get(edge.target) ?? 0) + edge.weight);
  }

  for (const node of result.nodes) {
    const degree = neighbors.get(node.symbol)?.size ?? 0;
    const strength = strengths.get(node.symbol) ?? 0;
    if (node.degree !== degree || Math.abs(node.strength - strength) > 1e-9) {
      throw new Error(
        "Co-occurrence Graph node degree/strength does not match its edge set.",
      );
    }
  }
}

export function validateP3MeasurementAdapterBundle(input: {
  readonly bundle: P3MeasurementAdapterBundle;
  readonly dataset: ResearchPipelineDataset;
  readonly context: P3MeasurementContext;
  readonly tierSeries: readonly ConsensusTierSeries[];
}): P3MeasurementAdapterBundle {
  const { bundle, dataset, context, tierSeries } = input;
  if (
    !bundle ||
    !dataset ||
    !context ||
    context.researchStage !== "descriptive_measurement"
  ) {
    throw new Error(
      "P3 measurements require a dataset and descriptive_measurement research context.",
    );
  }
  if (context.datasetIdentity.contentHash !== dataset.contentHash) {
    throw new Error(
      "P3 research context dataset hash does not match the consensus dataset.",
    );
  }
  if (!Array.isArray(tierSeries) || tierSeries.length === 0) {
    throw new Error(
      "P3 HMM measurements require verified, separate station/tier sequences.",
    );
  }
  if (
    !Array.isArray(bundle.hmm) ||
    bundle.hmm.length === 0 ||
    !Array.isArray(bundle.limitations) ||
    bundle.limitations.length === 0 ||
    bundle.limitations.some((item) => typeof item !== "string" || !item.trim())
  ) {
    throw new Error(
      "P3 measurement bundle must include HMM results and explicit limitations.",
    );
  }

  validateTir(bundle.tir, context);

  const allSeries = new Map<string, ConsensusTierSeries>();
  for (const series of tierSeries) {
    if (
      series.datasetId !== dataset.datasetId ||
      series.datasetContentHash !== dataset.contentHash ||
      !Number.isSafeInteger(series.observationCount) ||
      series.observationCount < 1 ||
      !Array.isArray(series.observations) ||
      !Array.isArray(series.values) ||
      series.observations.length !== series.observationCount ||
      series.values.length !== series.observationCount ||
      series.observations.some(
        (item, index) =>
          item.sequenceIndex !== index || item.value !== series.values[index],
      )
    ) {
      throw new Error(
        "P3 tier series must be complete and belong to the supplied consensus dataset.",
      );
    }
    const key = JSON.stringify([series.stationId, series.tierId]);
    if (allSeries.has(key))
      throw new Error("P3 input contains duplicate station/tier sequences.");
    allSeries.set(key, series);
  }

  const knownSeries = new Map<
    string,
    {
      series: ConsensusTierSeries;
      expectedObservationCount: number;
      expectedSymbols: readonly string[];
    }
  >();
  if (context.domain === "regional") {
    const scopedDraws = dataset.consensus.validatedDraws
      .filter((draw) => draw.stationId === context.scope.stationId)
      .sort((left, right) =>
        left.drawDate < right.drawDate
          ? -1
          : left.drawDate > right.drawDate
            ? 1
            : 0,
      );
    if (
      scopedDraws.length !== context.eligibleDrawCount ||
      context.window.endExclusive > scopedDraws.length
    ) {
      throw new Error(
        "P3 regional series window does not match the validated station draw sequence.",
      );
    }
    const selectedDrawIds = new Set(
      scopedDraws
        .slice(context.window.startInclusive, context.window.endExclusive)
        .map((draw) => draw.drawId),
    );
    for (const tierId of context.scope.tierIds) {
      const key = JSON.stringify([context.scope.stationId, tierId]);
      const series = allSeries.get(key);
      if (!series)
        throw new Error(
          "P3 input is missing a selected regional station/tier sequence.",
        );
      const selectedObservations = series.observations.filter((item) =>
        selectedDrawIds.has(item.drawId),
      );
      const expectedObservationCount = selectedObservations.length;
      const expectedSymbols = [
        ...new Set(selectedObservations.map((item) => item.value)),
      ];
      if (expectedObservationCount < 1) {
        throw new Error(
          "P3 selected regional station/tier window contains no observations.",
        );
      }
      knownSeries.set(key, {
        series,
        expectedObservationCount,
        expectedSymbols,
      });
    }
  } else {
    for (const [key, series] of allSeries) {
      knownSeries.set(key, {
        series,
        expectedObservationCount: series.observationCount,
        expectedSymbols: [...new Set(series.values)],
      });
    }
  }

  if (!Array.isArray(bundle.csi)) {
    throw new Error(
      "P3 CSI measurements must be supplied as a station/tier result list.",
    );
  }
  const seenCsiSeries = new Set<string>();
  for (const measurement of bundle.csi) {
    const key = measurement
      ? JSON.stringify([measurement.stationId, measurement.tierId])
      : "";
    if (!knownSeries.has(key)) {
      throw new Error(
        "CSI measurement must reference one supplied station/tier sequence.",
      );
    }
    validateCsi(measurement, context, knownSeries, seenCsiSeries);
  }
  if (
    seenCsiSeries.size !== knownSeries.size ||
    [...knownSeries.keys()].some((key) => !seenCsiSeries.has(key))
  ) {
    throw new Error(
      "P3 CSI bundle must provide exactly one result for every supplied station/tier sequence.",
    );
  }

  const mssaMeasurements = bundle.mssa ?? [];
  if (!Array.isArray(mssaMeasurements))
    throw new Error(
      "P3 MSSA measurements must be supplied as a station/tier result list.",
    );
  const seenMssaSeries = new Set<string>();
  for (const measurement of mssaMeasurements)
    validateMssa(measurement, context, knownSeries, seenMssaSeries);
  const mssaEligibleKeys = [...knownSeries.entries()]
    .filter(([, value]) => value.expectedObservationCount >= 8)
    .map(([key]) => key);
  if (
    seenMssaSeries.size !== mssaEligibleKeys.length ||
    mssaEligibleKeys.some((key) => !seenMssaSeries.has(key))
  ) {
    throw new Error(
      "P3 MSSA bundle must provide exactly one result for every station/tier sequence with at least 8 observations.",
    );
  }

  const seenSeries = new Set<string>();
  for (const measurement of bundle.hmm) {
    validateHmm(measurement, context, dataset, knownSeries, seenSeries);
  }
  if (
    seenSeries.size !== knownSeries.size ||
    [...knownSeries.keys()].some((key) => !seenSeries.has(key))
  ) {
    throw new Error(
      "P3 HMM bundle must provide exactly one result for every supplied station/tier sequence.",
    );
  }

  if (bundle.cooccurrenceGraph !== undefined) {
    if (!Array.isArray(bundle.cooccurrenceGraph)) {
      throw new Error(
        "P3 Co-occurrence Graph measurements must be a station/tier result list.",
      );
    }

    const seenGraphSeries = new Set<string>();
    for (const measurement of bundle.cooccurrenceGraph) {
      validateCooccurrenceGraph(
        measurement,
        context,
        knownSeries,
        seenGraphSeries,
      );
    }

    if (
      seenGraphSeries.size !== knownSeries.size ||
      [...knownSeries.keys()].some((key) => !seenGraphSeries.has(key))
    ) {
      throw new Error(
        "P3 Co-occurrence Graph bundle must provide exactly one result for every supplied station/tier sequence.",
      );
    }
  }

  return bundle;
}

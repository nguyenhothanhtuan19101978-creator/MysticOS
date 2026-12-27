import {
  calculateCompositeStructuralIndexV1,
  type CompositeComponentProvenance,
} from "./CompositeStructuralIndexV1";
import { buildCooccurrenceGraph } from "./CooccurrenceGraph";
import {
  decodeCategoricalHMM,
  inferCategoricalHMM,
  type CategoricalHMMParameters,
} from "./CategoricalHMM";
import { sha256CanonicalResearchValue } from "./DeterministicResearch";
import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import {
  getP3ResearchScopeId,
  type P3CategoricalCSIMeasurement,
  type P3CategoricalHMMMeasurement,
  type P3CategoricalMSSAMeasurement,
  type P3CategoricalCooccurrenceGraphMeasurement,
  type P3MeasurementAdapter,
  type P3MeasurementAdapterInput,
  type P3MeasurementProvenance,
} from "./P3MeasurementAdapterContract";
import { calculateShannonEntropy } from "./SymbolicEntropy";
import { calculateMultiChannelSSA } from "./MultiChannelSingularSpectrumAnalysis";
import { evaluateTirV0, type TirV0Configuration } from "./TirV0";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;
const TWO_DIGIT_ALPHABET = Object.freeze(
  Array.from({ length: 100 }, (_, value) => String(value).padStart(2, "0")),
);

export interface RegionalP3HMMParameterSet {
  readonly stationId: string;
  readonly tierId: string;
  readonly parameterSetId: string;
  readonly parameterSetVersion: string;
  readonly parameterSetHash: string;
  readonly parameters: CategoricalHMMParameters;
}

export interface RegionalP3ProductionAdapterConfiguration {
  readonly adapterId: string;
  readonly adapterVersion: string;
  /** One externally approved parameter set for every selected station/tier. */
  readonly hmmParameterSets: readonly RegionalP3HMMParameterSet[];
  /** Explicit P3 TIR configuration; no lenses are supplied, so output remains not_scored. */
  readonly tirConfiguration: TirV0Configuration;
}

function requireText(value: unknown, field: string): asserts value is string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(field + " must be a non-empty string.");
  }
}

function isRealIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + "T00:00:00.000Z");
  return (
    Number.isFinite(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function seriesKey(stationId: string, tierId: string): string {
  return JSON.stringify([stationId, tierId]);
}

function validateParameterSetIdentity(
  parameterSet: RegionalP3HMMParameterSet,
): void {
  requireText(parameterSet.stationId, "HMM parameter stationId");
  requireText(parameterSet.tierId, "HMM parameter tierId");
  requireText(parameterSet.parameterSetId, "HMM parameterSetId");
  requireText(parameterSet.parameterSetVersion, "HMM parameterSetVersion");
  if (!SHA256_PATTERN.test(parameterSet.parameterSetHash)) {
    throw new Error("HMM parameterSetHash must be a SHA-256 digest.");
  }
  if (
    !parameterSet.parameters ||
    typeof parameterSet.parameters !== "object" ||
    !Array.isArray(parameterSet.parameters.initialProbabilities) ||
    !Array.isArray(parameterSet.parameters.transitionMatrix) ||
    !Array.isArray(parameterSet.parameters.emissionMatrix)
  ) {
    throw new Error(
      "Externally specified HMM probability matrices are required.",
    );
  }
}

function buildProvenance(
  input: P3MeasurementAdapterInput,
): P3MeasurementProvenance {
  return {
    datasetContentHash: input.dataset.contentHash,
    scopeId: getP3ResearchScopeId(input.context),
    window: { ...input.context.window },
  };
}

async function selectedWindow(input: P3MeasurementAdapterInput) {
  const { dataset, context } = input;
  if (context.domain !== "regional") {
    throw new Error(
      "The regional P3 production adapter requires an explicit regional research context.",
    );
  }
  requireText(dataset.datasetId, "datasetId");
  if (
    !SHA256_PATTERN.test(dataset.contentHash) ||
    !dataset.consensus ||
    !Array.isArray(dataset.consensus.validatedDraws) ||
    !Array.isArray(dataset.consensus.quarantinedDraws) ||
    !dataset.consensus.summary
  ) {
    throw new Error(
      "Regional P3 requires a complete SHA-256-bound consensus dataset.",
    );
  }
  const { summary, validatedDraws, quarantinedDraws } = dataset.consensus;
  if (
    validatedDraws.length === 0 ||
    quarantinedDraws.length !== 0 ||
    summary.evaluatedDrawCount !== validatedDraws.length ||
    summary.validatedDrawCount !== validatedDraws.length ||
    summary.pendingDrawCount !== 0 ||
    summary.disputedDrawCount !== 0
  ) {
    throw new Error(
      "Regional P3 is blocked unless the complete consensus batch is fully validated with no quarantined draws.",
    );
  }
  const verifiedHash = await hashExperimentSnapshotPayload({
    schemaVersion: 1,
    datasetId: dataset.datasetId,
    consensus: dataset.consensus,
  });
  if (verifiedHash.toLowerCase() !== dataset.contentHash.toLowerCase()) {
    throw new Error(
      "Regional P3 dataset hash does not match the complete consensus batch.",
    );
  }
  const stationDraws = validatedDraws.filter(
    (draw) => draw.stationId === context.scope.stationId,
  );
  if (
    stationDraws.length !== context.eligibleDrawCount ||
    context.window.unit !== "eligible-draws" ||
    !Number.isSafeInteger(context.window.startInclusive) ||
    !Number.isSafeInteger(context.window.endExclusive) ||
    context.window.startInclusive < 0 ||
    context.window.endExclusive <= context.window.startInclusive ||
    context.window.endExclusive > stationDraws.length
  ) {
    throw new Error(
      "Regional P3 station draw sequence does not match the validated context bounds.",
    );
  }
  const seenDrawIds = new Set<string>();
  for (let index = 0; index < stationDraws.length; index += 1) {
    const draw = stationDraws[index];
    if (
      draw.status !== "validated" ||
      !isRealIsoDate(draw.drawDate) ||
      !SHA256_PATTERN.test(draw.provenance?.consensusHash ?? "") ||
      seenDrawIds.has(draw.drawId) ||
      (index > 0 && draw.drawDate <= stationDraws[index - 1].drawDate)
    ) {
      throw new Error(
        "Regional P3 station draws require unique identities, valid consensus hashes and strictly ascending dates.",
      );
    }
    seenDrawIds.add(draw.drawId);
  }
  const draws = stationDraws.slice(
    context.window.startInclusive,
    context.window.endExclusive,
  );
  if (draws.length !== context.windowObservationCount) {
    throw new Error(
      "Regional P3 selected draw window does not match context.windowObservationCount.",
    );
  }
  return draws;
}

function validateSeries(input: P3MeasurementAdapterInput) {
  const { dataset, context, tierSeries } = input;
  if (context.domain !== "regional") {
    throw new Error(
      "The regional P3 production adapter requires a regional context.",
    );
  }
  const selected = tierSeries.filter(
    (series) =>
      series.stationId === context.scope.stationId &&
      context.scope.tierIds.includes(series.tierId),
  );
  if (
    selected.length !== context.scope.tierIds.length ||
    new Set(selected.map((series) => series.tierId)).size !==
      context.scope.tierIds.length
  ) {
    throw new Error(
      "P3 requires exactly one verified series for every explicitly selected regional tier.",
    );
  }
  if (
    context.datasetIdentity.contentHash !== dataset.contentHash ||
    context.datasetIdentity.stationId !== context.scope.stationId ||
    JSON.stringify([...context.datasetIdentity.tierIds].sort()) !==
      JSON.stringify([...context.scope.tierIds].sort())
  ) {
    throw new Error(
      "Regional P3 context identity does not match the supplied dataset and explicit tier scope.",
    );
  }
  const sourceDraws = dataset.consensus.validatedDraws.filter(
    (draw) => draw.stationId === context.scope.stationId,
  );
  for (const series of selected) {
    if (
      series.datasetId !== dataset.datasetId ||
      series.datasetContentHash !== dataset.contentHash ||
      !Number.isSafeInteger(series.observationCount) ||
      series.observationCount < 1 ||
      series.observations.length !== series.observationCount ||
      series.values.length !== series.observationCount ||
      series.observations.some(
        (item, index) =>
          item.sequenceIndex !== index || item.value !== series.values[index],
      )
    ) {
      throw new Error(
        "Selected regional tier series is incomplete or belongs to another dataset.",
      );
    }
    const expected = sourceDraws.flatMap((draw) =>
      (draw.results[series.tierId] ?? []).map((value, withinDrawPosition) => ({
        drawId: draw.drawId,
        drawDate: draw.drawDate,
        withinDrawPosition,
        value,
      })),
    );
    if (
      expected.length !== series.observationCount ||
      expected.some((item, index) => {
        const actual = series.observations[index];
        return (
          !actual ||
          actual.drawId !== item.drawId ||
          actual.drawDate !== item.drawDate ||
          actual.withinDrawPosition !== item.withinDrawPosition ||
          actual.value !== item.value
        );
      })
    ) {
      throw new Error(
        "Regional tier series observations do not exactly match the validated consensus draw records.",
      );
    }
  }
  return selected.sort((left, right) =>
    left.tierId < right.tierId ? -1 : left.tierId > right.tierId ? 1 : 0,
  );
}

/**
 * Production P3 binding for consensus-backed regional categorical research.
 * Each tier is measured independently. HMM parameters are external, hash-checked
 * inputs; this adapter never fits, initializes or substitutes model parameters.
 */
export function createRegionalP3ProductionAdapter(
  configuration: RegionalP3ProductionAdapterConfiguration,
): P3MeasurementAdapter {
  requireText(configuration?.adapterId, "adapterId");
  requireText(configuration?.adapterVersion, "adapterVersion");
  if (!Array.isArray(configuration.hmmParameterSets)) {
    throw new Error("An explicit HMM parameter-set registry is required.");
  }
  if (
    !configuration.tirConfiguration?.gate ||
    !configuration.tirConfiguration?.aggregation
  ) {
    throw new Error(
      "An explicit versioned TIR configuration is required, even though P3 will not score TIR.",
    );
  }
  const tirConfiguration = Object.freeze({
    gate: Object.freeze({ ...configuration.tirConfiguration.gate }),
    aggregation: Object.freeze({
      ...configuration.tirConfiguration.aggregation,
    }),
  });
  const tirValidation = evaluateTirV0({ lenses: {}, config: tirConfiguration });
  if (
    tirValidation.status !== "not_scored" ||
    tirValidation.gatePassed !== false
  ) {
    throw new Error(
      "P3 TIR configuration must produce a strictly not_scored result.",
    );
  }
  const parameterSets = new Map<string, RegionalP3HMMParameterSet>();
  for (const parameterSet of configuration.hmmParameterSets) {
    validateParameterSetIdentity(parameterSet);
    const key = seriesKey(parameterSet.stationId, parameterSet.tierId);
    if (parameterSets.has(key)) {
      throw new Error(
        "HMM parameter registry contains a duplicate station/tier parameter set.",
      );
    }
    const parameters = Object.freeze({
      initialProbabilities: Object.freeze([
        ...parameterSet.parameters.initialProbabilities,
      ]),
      transitionMatrix: Object.freeze(
        parameterSet.parameters.transitionMatrix.map((row) =>
          Object.freeze([...row]),
        ),
      ),
      emissionMatrix: Object.freeze(
        parameterSet.parameters.emissionMatrix.map((row) =>
          Object.freeze([...row]),
        ),
      ),
    });
    parameterSets.set(
      key,
      Object.freeze({
        ...parameterSet,
        parameters,
      }),
    );
  }

  return {
    adapterId: configuration.adapterId,
    adapterVersion: configuration.adapterVersion,
    run: async (input: P3MeasurementAdapterInput) => {
      if (
        !input ||
        !input.dataset ||
        !input.context ||
        input.context.researchStage !== "descriptive_measurement"
      ) {
        throw new Error(
          "Regional P3 production measurements require a descriptive research context.",
        );
      }
      const draws = await selectedWindow(input);
      const seriesList = validateSeries(input);
      const selectedDrawIds = new Set(draws.map((draw) => draw.drawId));
      const provenance = buildProvenance(input);
      const componentProvenance: CompositeComponentProvenance = {
        ...provenance,
        window: { ...provenance.window },
      };
      const scopeId = provenance.scopeId;
      const csi: P3CategoricalCSIMeasurement[] = [];
      const hmm: P3CategoricalHMMMeasurement[] = [];
      const mssa: P3CategoricalMSSAMeasurement[] = [];
      const cooccurrenceGraph: P3CategoricalCooccurrenceGraphMeasurement[] = [];

      for (const series of seriesList) {
        const observations = series.observations.filter((item) =>
          selectedDrawIds.has(item.drawId),
        );
        if (observations.length === 0) {
          throw new Error(
            "Selected P3 window has no observations for tier " +
              series.tierId +
              ".",
          );
        }
        const values = observations.map((item) => item.value);
        const byDraw = new Map<string, string[]>();
        for (const observation of observations) {
          const bucket = byDraw.get(observation.drawId) ?? [];
          bucket.push(observation.value);
          byDraw.set(observation.drawId, bucket);
        }
        const graphDraws = draws.map((draw) => ({
          drawId: draw.drawId,
          status: "validated" as const,
          scopeId,
          symbols: byDraw.get(draw.drawId) ?? [],
        }));
        if (graphDraws.some((draw) => draw.symbols.length === 0)) {
          throw new Error(
            "Selected P3 graph window contains a draw with no tier observations.",
          );
        }
        const nodeUniverse = [...new Set(values)].sort();
        const entropy = calculateShannonEntropy({
          symbols: values,
          alphabet: TWO_DIGIT_ALPHABET,
        });
        const graph = buildCooccurrenceGraph({
          draws: graphDraws,
          nodeUniverse,
          scopeId,
        });
        cooccurrenceGraph.push({
          stationId: series.stationId,
          tierId: series.tierId,
          result: graph,
          provenance,
        });
        const result = calculateCompositeStructuralIndexV1({
          context: input.context,
          symbolicEntropy: {
            measurement: entropy,
            provenance: componentProvenance,
          },
          graphTopology: {
            measurement: graph,
            provenance: componentProvenance,
          },
        });
        csi.push({
          stationId: series.stationId,
          tierId: series.tierId,
          result,
          provenance,
        });

        if (values.length >= 8) {
          mssa.push({
            stationId: series.stationId,
            tierId: series.tierId,
            result: calculateMultiChannelSSA(values),
            provenance,
          });
        }

        const key = seriesKey(series.stationId, series.tierId);
        const parameterSet = parameterSets.get(key);
        if (!parameterSet) {
          throw new Error(
            "Missing externally specified HMM parameter set for station/tier " +
              series.stationId +
              "/" +
              series.tierId +
              ".",
          );
        }
        const actualParameterHash = await sha256CanonicalResearchValue(
          parameterSet.parameters,
        );
        if (
          actualParameterHash.toLowerCase() !==
          parameterSet.parameterSetHash.toLowerCase()
        ) {
          throw new Error(
            "HMM parameter-set hash does not match the exact supplied parameter matrix for " +
              series.stationId +
              "/" +
              series.tierId +
              ".",
          );
        }
        const evaluationIdHash = await sha256CanonicalResearchValue({
          datasetContentHash: input.dataset.contentHash,
          scopeId,
          window: input.context.window,
          stationId: series.stationId,
          tierId: series.tierId,
          parameterSetId: parameterSet.parameterSetId,
          parameterSetVersion: parameterSet.parameterSetVersion,
          parameterSetHash: actualParameterHash,
        });
        const evaluationId =
          "p3-hmm-" + evaluationIdHash.slice("sha256:".length, 30);
        const hmmInput = {
          evaluationId,
          version: parameterSet.parameterSetVersion,
          observations: values,
          parameters: parameterSet.parameters,
        };
        hmm.push({
          stationId: series.stationId,
          tierId: series.tierId,
          parameterSource: "externally-specified",
          parameterSetId: parameterSet.parameterSetId,
          parameterSetVersion: parameterSet.parameterSetVersion,
          parameterSetHash: actualParameterHash,
          parameters: parameterSet.parameters,
          inference: inferCategoricalHMM(hmmInput),
          decoding: decodeCategoricalHMM(hmmInput),
          provenance,
        });
      }

      const tir = evaluateTirV0({
        lenses: {},
        config: tirConfiguration,
      });
      if (tir.status !== "not_scored" || tir.gatePassed !== false) {
        throw new Error(
          "P3 TIR must remain strictly not_scored until validated null-standardized lenses exist.",
        );
      }
      return {
        csi,
        tir,
        hmm,
        mssa,
        cooccurrenceGraph,
        limitations: [
          "P3 measurements are descriptive only; no null test, significance claim, forecast or betting signal is produced.",
          "Categorical MSSA uses 100 one-hot channels and diagonal-averaged reconstruction; sequences shorter than 8 observations are explicitly omitted.",
          "MSSA component retention is a fixed descriptive policy (up to 8 components or 80% energy); no forecast is released and no MSSA-specific P4 validation is implied.",
          "Each CSI and HMM result is bound to one station/tier sequence and the exact selected draw window.",
          "Shannon entropy uses the fixed two-digit categorical alphabet 00..99; the plug-in estimator is not bias-corrected.",
          "Co-occurrence graph nodes are the symbols observed in that tier's selected window; isolates are retained within that declared observed node universe.",
          "HMM parameters are externally specified and SHA-256 checked; no training, fitting, imputation or default parameter substitution occurs.",
          "TIR v0 is emitted as not_scored because P3 does not generate or validate its null distributions.",
        ],
      };
    },
  };
}

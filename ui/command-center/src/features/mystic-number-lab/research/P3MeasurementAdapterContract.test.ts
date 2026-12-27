import { describe, expect, it } from "vitest";
import type { ConsensusTierSeries } from "./ConsensusTierSeries";
import { buildCooccurrenceGraph } from "./CooccurrenceGraph";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";
import type { GenericStructuralResearchContext } from "./StructuralResearchContext";
import {
  getP3ResearchScopeId,
  validateP3MeasurementAdapterBundle,
  type P3MeasurementAdapterBundle,
  type P3CategoricalHMMMeasurement,
} from "./P3MeasurementAdapterContract";

const hash = "sha256:" + "a".repeat(64);

function fixture() {
  const context = {
    domain: "generic",
    scope: {
      domain: "generic",
      lotteryTypeId: "lottery-a",
      regionId: "region-a",
      definitionVersion: "1",
    },
    datasetIdentity: {
      datasetVersion: "dataset-v1",
      contentHash: hash,
      drawCount: 2,
      lotteryTypeId: "lottery-a",
      regionId: "region-a",
      definitionVersion: "1",
    },
    window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
    windowObservationCount: 2,
    eligibleDrawCount: 2,
    researchStage: "descriptive_measurement",
    validationPolicyVersion: "p3-validated-only-v1",
  } as GenericStructuralResearchContext;

  const dataset = {
    datasetId: "dataset-a",
    contentHash: hash,
    consensus: {
      validatedDraws: [],
      quarantinedDraws: [],
      summary: {
        evaluatedDrawCount: 2,
        validatedDrawCount: 2,
        pendingDrawCount: 0,
        disputedDrawCount: 0,
      },
    },
  } as unknown as ResearchPipelineDataset;

  const series = {
    datasetId: dataset.datasetId,
    datasetContentHash: hash,
    stationId: "station-a",
    tierId: "special",
    observationCount: 3,
    observations: [
      {
        sequenceIndex: 0,
        drawId: "d1",
        drawDate: "2026-11-01",
        withinDrawPosition: 0,
        value: "07",
      },
      {
        sequenceIndex: 1,
        drawId: "d2",
        drawDate: "2026-11-02",
        withinDrawPosition: 0,
        value: "12",
      },
      {
        sequenceIndex: 2,
        drawId: "d2",
        drawDate: "2026-11-02",
        withinDrawPosition: 1,
        value: "00",
      },
    ],
    values: ["07", "12", "00"],
  } as ConsensusTierSeries;

  const scopeId = getP3ResearchScopeId(context);
  const window = context.window;
  const graph = buildCooccurrenceGraph({
    draws: [
      {
        drawId: "d1",
        status: "validated",
        scopeId,
        symbols: ["07"],
      },
      {
        drawId: "d2",
        status: "validated",
        scopeId,
        symbols: ["12", "00"],
      },
    ],
    nodeUniverse: ["07", "12", "00"],
    scopeId,
  });
  const hmm: P3CategoricalHMMMeasurement = {
    stationId: "station-a",
    tierId: "special",
    parameterSource: "externally-specified",
    parameterSetId: "hmm-parameters-a",
    parameterSetVersion: "1.0.0",
    parameterSetHash: hash,
    parameters: {
      initialProbabilities: [0.5, 0.5],
      transitionMatrix: [
        [0.8, 0.2],
        [0.2, 0.8],
      ],
      emissionMatrix: [
        Array.from({ length: 100 }, () => 0.01),
        Array.from({ length: 100 }, () => 0.01),
      ],
    },
    provenance: { datasetContentHash: hash, scopeId, window },
    inference: {
      evaluationId: "eval-a",
      version: "1.0.0",
      algorithm: "categorical-hmm-forward-viterbi-v2",
      stateCount: 2,
      observationCount: 3,
      logLikelihood: -4.2,
      filteredProbabilities: [
        [0.7, 0.3],
        [0.6, 0.4],
        [0.5, 0.5],
      ],
      posteriorProbabilities: [
        [0.8, 0.2],
        [0.5, 0.5],
        [0.4, 0.6],
      ],
    },
    decoding: {
      evaluationId: "eval-a",
      version: "1.0.0",
      algorithm: "categorical-hmm-forward-viterbi-v2",
      stateCount: 2,
      statePath: [0, 1, 1],
      pathLogProbability: -5.1,
    },
  };

  const bundle = {
    csi: [
      {
        stationId: "station-a",
        tierId: "special",
        result: {
          methodId: "composite-structural-index-v1",
          methodVersion: "1.0.0",
          status: "deferred",
          score: null,
          unit: "normalized-descriptive-index-0-to-1",
          domain: "generic",
          datasetIdentity: context.datasetIdentity,
          scope: context.scope,
          window,
          researchStage: "descriptive_measurement",
          validationPolicyVersion: context.validationPolicyVersion,
        },
        provenance: { datasetContentHash: hash, scopeId, window },
      },
    ],
    tir: {
      methodId: "topological-information-resonance",
      methodVersion: "0.1.0",
      status: "not_scored",
      gatePassed: false,
    },
    hmm: [hmm],
    mssa: [],
    cooccurrenceGraph: [
      {
        stationId: "station-a",
        tierId: "special",
        result: graph,
        provenance: { datasetContentHash: hash, scopeId, window },
      },
    ],
    limitations: [
      "P3 outputs are descriptive and use externally specified HMM parameters.",
    ],
  } as unknown as P3MeasurementAdapterBundle;

  return { context, dataset, series, bundle, hmm };
}

describe("P3MeasurementAdapterContract", () => {
  it("accepts CSI, TIR and per-tier HMM outputs with matching dataset and window provenance", () => {
    const value = fixture();
    expect(
      validateP3MeasurementAdapterBundle({
        bundle: value.bundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toBe(value.bundle);
  });

  it("rejects missing or duplicate station/tier CSI measurements", () => {
    const value = fixture();
    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: { ...value.bundle, csi: [] },
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/exactly one result for every supplied station\/tier/i);

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: {
          ...value.bundle,
          csi: [value.bundle.csi[0]!, value.bundle.csi[0]!],
        },
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/duplicate station\/tier/i);
  });

  it("rejects CSI whose station/tier identity is not present in the supplied sequence set", () => {
    const value = fixture();
    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: {
          ...value.bundle,
          csi: [{ ...value.bundle.csi[0]!, tierId: "other-tier" }],
        },
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/supplied station\/tier sequence/i);
  });

  it("rejects CSI components whose sample sizes do not match the station/tier window", () => {
    const value = fixture();
    const provenance = {
      datasetContentHash: hash,
      scopeId: getP3ResearchScopeId(value.context),
      window: value.context.window,
    };
    const csi = value.bundle.csi[0]!;
    const invalidBundle = {
      ...value.bundle,
      csi: [
        {
          ...csi,
          result: {
            ...csi.result,
            status: "provisional",
            score: 0.5,
            componentVector: {
              symbolicEntropy: {
                methodId: "empirical-shannon-entropy",
                methodVersion: "1.0.0",
                rawValue: 1,
                normalizedValue: 0.5,
                normalization: "divide-by-log2-declared-alphabet-size",
                sampleSize: 2,
                provenance,
              },
              graphTopology: {
                methodId: "same-draw-undirected-weighted-cooccurrence",
                methodVersion: "1.0.0",
                rawValue: 0.4,
                normalizedValue: 0.4,
                normalization:
                  "average-local-clustering-already-bounded-0-to-1",
                sampleSize: 2,
                provenance,
              },
            },
          },
        },
      ],
    } as unknown as P3MeasurementAdapterBundle;
    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/entropy component sample size/i);
  });

  it("rejects HMM outputs whose observation count differs from the source tier series", () => {
    const value = fixture();
    const invalidBundle = {
      ...value.bundle,
      hmm: [
        {
          ...value.hmm,
          inference: { ...value.hmm.inference, observationCount: 2 },
        },
      ],
    } as unknown as P3MeasurementAdapterBundle;

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/source tier-series length/i);
  });

  it("rejects HMM provenance from a different research scope", () => {
    const value = fixture();
    const invalidBundle = {
      ...value.bundle,
      hmm: [
        {
          ...value.hmm,
          provenance: {
            ...value.hmm.provenance,
            scopeId: "generic:other-region:v1",
          },
        },
      ],
    } as unknown as P3MeasurementAdapterBundle;

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/provenance does not match/i);
  });

  it("rejects a TIR score without provenance", () => {
    const value = fixture();
    const invalidBundle = {
      ...value.bundle,
      tir: {
        methodId: "topological-information-resonance",
        methodVersion: "0.1.0",
        status: "candidate_resonance",
        gatePassed: true,
      },
    } as unknown as P3MeasurementAdapterBundle;

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/must remain not_scored in the P3/i);
  });

  it("rejects incomplete HMM coverage when a source station/tier sequence is omitted", () => {
    const value = fixture();
    const extraSeries = {
      ...value.series,
      stationId: "station-b",
    };
    const extraCsi = {
      ...value.bundle.csi[0]!,
      stationId: "station-b",
    };
    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: { ...value.bundle, csi: [...value.bundle.csi, extraCsi] },
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series, extraSeries],
      }),
    ).toThrow(/exactly one result for every supplied station\/tier/i);
  });

  it("rejects residual TIR score fields even when status claims not_scored", () => {
    const value = fixture();
    const invalidBundle = {
      ...value.bundle,
      tir: {
        ...value.bundle.tir,
        compositeScore: 1.25,
      },
    } as unknown as P3MeasurementAdapterBundle;

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/strictly unscored/i);
  });

  it("rejects a Co-occurrence Graph artifact outside the exact research scope", () => {
    const value = fixture();
    const graphMeasurement = value.bundle.cooccurrenceGraph?.[0];
    if (!graphMeasurement) {
      throw new Error("Graph fixture missing.");
    }

    const invalidBundle = {
      ...value.bundle,
      cooccurrenceGraph: [
        {
          ...graphMeasurement,
          result: {
            ...graphMeasurement.result,
            scopeId: "forged-scope",
          },
        },
      ],
    };

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(
      /Co-occurrence Graph method, scope, window or topology is invalid/i,
    );
  });

  it("rejects duplicate station/tier HMM outputs rather than merging sequences", () => {
    const value = fixture();
    const invalidBundle = {
      ...value.bundle,
      hmm: [value.hmm, value.hmm],
    } as unknown as P3MeasurementAdapterBundle;

    expect(() =>
      validateP3MeasurementAdapterBundle({
        bundle: invalidBundle,
        dataset: value.dataset,
        context: value.context,
        tierSeries: [value.series],
      }),
    ).toThrow(/duplicate station\/tier/i);
  });
});

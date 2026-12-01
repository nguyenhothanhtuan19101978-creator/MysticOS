import type { ResearchPipelineContext, ResearchPipelineDataset, P3MeasurementBundle } from "./ResearchPipelineOrchestrator";
import type { ConsensusTierSeries } from "./ConsensusTierSeries";
import { getP3ResearchScopeId } from "./P3MeasurementAdapterContract";

export const TEST_DATASET_HASH = "sha256:" + "a".repeat(64);
export const TEST_HMM_PARAMETER_HASH = "sha256:" + "b".repeat(64);

export function createP3TestContext(contentHash = TEST_DATASET_HASH): ResearchPipelineContext {
    return {
        schemaVersion: 1,
        domain: "generic",
        scope: {
            domain: "generic",
            lotteryTypeId: "lotto",
            regionId: "north",
            definitionVersion: "1"
        },
        symbolEncoding: {
            domain: "generic",
            kind: "integer-number",
            minimum: 0,
            maximum: 99
        },
        observationOrdering: {
            domain: "generic",
            field: "drawAt",
            direction: "ascending",
            tieBreak: "none"
        },
        method: { methodId: "p3-test", methodVersion: "1.0.0" },
        window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
        observationUnit: "eligible-draw",
        researchStage: "descriptive_measurement",
        validationPolicyVersion: "p3-test-policy-v1",
        eligibleDrawCount: 1,
        windowObservationCount: 1,
        datasetIdentity: {
            datasetVersion: "dataset-v1",
            lotteryTypeId: "lotto",
            regionId: "north",
            definitionVersion: "1",
            drawCount: 1,
            contentHash
        },
        completeness: {
            suppliedDrawCount: 1,
            eligibleDrawCount: 1,
            calendarDateGaps: [],
            limitations: []
        }
    } as unknown as ResearchPipelineContext;
}

/** Builds a deterministic, contract-valid descriptive P3 fixture for pipeline tests. */
export function createP3TestBundle(
    dataset: ResearchPipelineDataset,
    context: ResearchPipelineContext,
    tierSeries: readonly ConsensusTierSeries[],
    csiScore = 0.4
): P3MeasurementBundle {
    const scopeId = getP3ResearchScopeId(context);
    const window = context.window;
    return {
        csi: tierSeries.map(series => {
            const provenance = {
                datasetContentHash: dataset.contentHash,
                scopeId,
                window
            };
            return {
                stationId: series.stationId,
                tierId: series.tierId,
                result: {
                    methodId: "composite-structural-index-v1" as const,
                    methodVersion: "1.0.0" as const,
                    status: "provisional" as const,
                    score: csiScore,
                    unit: "normalized-descriptive-index-0-to-1" as const,
                    domain: context.domain,
                    datasetIdentity: context.datasetIdentity,
                    scope: context.scope,
                    window,
                    researchStage: "descriptive_measurement" as const,
                    validationPolicyVersion: context.validationPolicyVersion,
                    componentVector: {
                        symbolicEntropy: {
                            methodId: "empirical-shannon-entropy",
                            methodVersion: "1.0.0",
                            rawValue: 0.5,
                            normalizedValue: 0.5,
                            normalization: "divide-by-log2-declared-alphabet-size",
                            sampleSize: series.observationCount,
                            provenance
                        },
                        graphTopology: {
                            methodId: "same-draw-undirected-weighted-cooccurrence",
                            methodVersion: "1.0.0",
                            rawValue: 0.4,
                            normalizedValue: 0.4,
                            normalization: "average-local-clustering-already-bounded-0-to-1",
                            sampleSize: context.windowObservationCount,
                            provenance
                        }
                    }
                },
                provenance
            };
        }),
        tir: {
            methodId: "topological-information-resonance",
            methodVersion: "0.1.0",
            status: "not_scored",
            gatePassed: false
        },
        hmm: tierSeries.map((series, index) => {
            const count = series.observationCount;
            const row = [0.7, 0.3];
            return {
                stationId: series.stationId,
                tierId: series.tierId,
                parameterSource: "externally-specified" as const,
                parameterSetId: "test-hmm-" + index,
                parameterSetVersion: "1.0.0",
                parameterSetHash: TEST_HMM_PARAMETER_HASH,
                parameters: {
                    initialProbabilities: [0.5, 0.5],
                    transitionMatrix: [[0.8, 0.2], [0.2, 0.8]],
                    emissionMatrix: [
                        Array.from({ length: 100 }, () => 0.01),
                        Array.from({ length: 100 }, () => 0.01)
                    ]
                },
                provenance: {
                    datasetContentHash: dataset.contentHash,
                    scopeId,
                    window
                },
                inference: {
                    evaluationId: "test-evaluation-" + index,
                    version: "1.0.0",
                    algorithm: "categorical-hmm-forward-viterbi-v2" as const,
                    stateCount: 2,
                    observationCount: count,
                    logLikelihood: -1 * count,
                    filteredProbabilities: Array.from({ length: count }, () => [...row]),
                    posteriorProbabilities: Array.from({ length: count }, () => [...row])
                },
                decoding: {
                    evaluationId: "test-evaluation-" + index,
                    version: "1.0.0",
                    algorithm: "categorical-hmm-forward-viterbi-v2" as const,
                    stateCount: 2,
                    statePath: Array.from({ length: count }, () => 0),
                    pathLogProbability: -1 * count
                }
            };
        }),
        limitations: ["Test-only P3 measurements; all HMM parameters are explicitly external."]
    } as unknown as P3MeasurementBundle;
}

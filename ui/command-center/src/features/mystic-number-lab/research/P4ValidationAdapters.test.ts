import { describe, expect, it } from "vitest";
import {
    executeP4ConformalValidation,
    executeP4ConformalValidationFromSourceSequence,
    executeP4NullValidation,
    executeP4NullValidationFromSourceSequence,
    executeP4WalkForwardValidation,
    executeP4WalkForwardValidationFromSourceSequence
} from "./P4ValidationAdapters";
import {
    createP4ValidationPreregistration,
    type P4ValidationPreregistrationInput
} from "./P4ValidationPreregistration";
import type { WalkForwardObservation } from "./WalkForwardEvaluation";
import { createP4SourceSequenceExecution } from "./P4SourceSequenceExecution";
import type { P4CanonicalSourceProjection } from "./P4SourceProjection";

async function createProtocol() {
    const input: P4ValidationPreregistrationInput = {
        schemaVersion: 1,
        preregistrationId: "p4-adapter-test",
        preregistrationVersion: "1.0.0",
        approvedAt: "2026-12-01T00:00:00.000Z",
        protocolReference: "test-only:p4-adapter-fixture",
        datasetContentHash: "sha256:" + "a".repeat(64),
        contextHash: "sha256:" + "b".repeat(64),
        eligibleDrawCount: 20,
        analysisWindow: { startInclusive: 0, endExclusive: 20 },
        sourceSequenceSelection: { stationId: "station-fixture", tierId: "tier-fixture", withinDrawPosition: 0 },
        nullValidation: {
            statisticId: "count-a",
            statisticVersion: "1.0.0",
            alternative: "greater",
            nullModels: [{
                modelId: "block-permutation",
                modelVersion: "1.0.0",
                seed: "adapter-test-seed",
                replicates: 12,
                blockLength: 2,
                dependence: {
                    declared: true,
                    rationale: "Test fixture only; not a production scientific justification."
                }
            }],
            familyId: "p4-single-test-family",
            familyTestIds: ["count-a"],
            multiplicityMethod: "holm",
            alpha: 0.05
        },
        walkForward: {
            evaluationId: "walk-forward-test",
            evaluationVersion: "1.0.0",
            targetId: "mean-target",
            targetVersion: "1.0.0",
            forecastHorizon: 2,
            scoringRuleId: "absolute-error",
            scoringRuleVersion: "1.0.0",
            scoreDirection: "lower-is-better",
            aggregation: "mean",
            passThreshold: 10,
            mode: "expanding",
            initialTrainingSize: 8,
            testWindowSize: 4,
            stepSize: 4
        },
        conformal: {
            evaluationId: "conformal-test",
            evaluationVersion: "1.0.0",
            candidateUniverseId: "two-candidates",
            candidateUniverseVersion: "1.0.0",
            nonconformityScoreId: "absolute-residual",
            nonconformityScoreVersion: "1.0.0",
            alpha: 0.1,
            calibrationStartInclusive: 0,
            calibrationEndExclusive: 10,
            evaluationStartInclusive: 10,
            evaluationEndExclusive: 20,
            exchangeability: "not-assumed",
            rationale: "Test fixture makes no formal exchangeability-based coverage claim."
        }
    };
    return createP4ValidationPreregistration(input);
}

function sourceProjection(): P4CanonicalSourceProjection {
    return Object.freeze({
        schemaVersion: 1,
        projectionId: "consensus-tier-position-sequences-v1",
        datasetId: "fixture-dataset",
        datasetContentHash: "sha256:" + "a".repeat(64),
        scopeId: "fixture-scope",
        window: { unit: "eligible-draws" as const, startInclusive: 0, endExclusive: 20 },
        eligibleDrawCount: 20,
        sequences: Object.freeze([Object.freeze({
            stationId: "station-fixture",
            tierId: "tier-fixture",
            withinDrawPosition: 0,
            observationCount: 20,
            observations: Object.freeze(Array.from({ length: 20 }, (_, index) => Object.freeze({
                sequenceIndex: index,
                drawId: "draw-" + index,
                drawDate: new Date(Date.UTC(2020, 0, index + 1)).toISOString().slice(0, 10),
                value: index % 2 === 0 ? "A" : "B"
            })))
        })])
    });
}

describe("P4ValidationAdapters", () => {
    it("executes a registered null sampler and emits hash-bound immutable evidence", async () => {
        const preregistration = await createProtocol();
        const observations = Array.from({ length: 20 }, (_, index) => index % 2 === 0 ? "A" : "B");
        const artifact = await executeP4NullValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            modelId: "block-permutation",
            observations,
            testId: "count-a",
            metric: {
                id: "count-a",
                version: "1.0.0",
                seamHandling: "seam-agnostic",
                evaluate: values => values.filter(value => value === "A").length
            }
        });
        expect(artifact.stage).toBe("p4_null_validation");
        expect(artifact.preregistration.configurationHash).toBe(preregistration.configurationHash);
        expect(artifact.inputHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(artifact.resultHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(artifact.result.evaluation.surrogateStatistics).toHaveLength(12);
        expect(artifact.result.multiplicity.rejectNull).toBe(false);
        expect(Object.isFrozen(artifact.result)).toBe(true);
    });

    it("executes each P4 stage from its immutable source-sequence envelope and retains the consumption receipt", async () => {
        const preregistration = await createProtocol();
        const projection = sourceProjection();
        const selection = preregistration.sourceSequenceSelection;
        const nullExecution = await createP4SourceSequenceExecution({
            stage: "p4_null_validation", projection, selection
        });
        const nullArtifact = await executeP4NullValidationFromSourceSequence({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            modelId: "block-permutation",
            testId: "count-a",
            metric: {
                id: "count-a",
                version: "1.0.0",
                seamHandling: "seam-agnostic",
                evaluate: values => values.filter(value => value === "A").length
            },
            execution: nullExecution
        });
        expect((nullArtifact.input as { observations: unknown[] }).observations).toEqual(nullExecution.observations);
        expect((nullArtifact.input as { sourceProjectionConsumption: unknown }).sourceProjectionConsumption)
            .toEqual(nullExecution.sourceProjectionConsumption);

        const walkExecution = await createP4SourceSequenceExecution({
            stage: "p4_walk_forward_validation", projection, selection
        });
        const walkArtifact = await executeP4WalkForwardValidationFromSourceSequence({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            target: {
                id: "mean-target",
                version: "1.0.0",
                fit: training => training[0].value
            },
            scoringRule: {
                id: "absolute-error",
                version: "1.0.0",
                evaluate: (model, test) => model === test[0].value ? 0 : 1
            },
            execution: walkExecution
        });
        expect((walkArtifact.input as { observations: unknown[] }).observations).toEqual(walkExecution.observations);
        expect((walkArtifact.input as { sourceProjectionConsumption: unknown }).sourceProjectionConsumption)
            .toEqual(walkExecution.sourceProjectionConsumption);

        const conformalExecution = await createP4SourceSequenceExecution({
            stage: "p4_conformal_validation", projection, selection
        });
        const conformalArtifact = await executeP4ConformalValidationFromSourceSequence({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            candidateUniverse: {
                id: "two-candidates",
                version: "1.0.0",
                candidates: [
                    { candidateId: "A", label: "Candidate A" },
                    { candidateId: "B", label: "Candidate B" }
                ]
            },
            scoring: {
                id: "absolute-residual",
                version: "1.0.0",
                calibrationScore: () => 1,
                candidateScore: () => 1
            },
            execution: conformalExecution
        });
        expect((conformalArtifact.input as { observations: unknown[] }).observations)
            .toEqual(conformalExecution.observations);
        expect((conformalArtifact.input as { sourceProjectionConsumption: unknown }).sourceProjectionConsumption)
            .toEqual(conformalExecution.sourceProjectionConsumption);
    });

    it("fails closed when a null statistic or registered model version does not match", async () => {
        const preregistration = await createProtocol();
        await expect(executeP4NullValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            modelId: "circular-shift",
            observations: Array.from({ length: 20 }, () => "A"),
            testId: "count-a",
            metric: {
                id: "count-a",
                version: "1.0.0",
                seamHandling: "seam-agnostic",
                evaluate: values => values.length
            }
        })).rejects.toThrow(/not present in the preregistration/i);

        await expect(executeP4NullValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            modelId: "block-permutation",
            observations: Array.from({ length: 20 }, () => "A"),
            testId: "count-a",
            metric: {
                id: "wrong-statistic",
                version: "1.0.0",
                seamHandling: "seam-agnostic",
                evaluate: values => values.length
            }
        })).rejects.toThrow(/identity\/version/i);
    });

    it("rejects a preregistration whose payload no longer matches its configuration hash", async () => {
        const preregistration = await createProtocol();
        const tampered = {
            ...preregistration,
            contextHash: "sha256:" + "c".repeat(64)
        };
        await expect(executeP4NullValidation({
            preregistration: tampered,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "c".repeat(64),
            modelId: "block-permutation",
            observations: Array.from({ length: 20 }, () => "A"),
            testId: "count-a",
            metric: {
                id: "count-a",
                version: "1.0.0",
                seamHandling: "seam-agnostic",
                evaluate: values => values.length
            }
        })).rejects.toThrow(/configuration hash/i);
    });

    it("runs chronological walk-forward folds using the preregistered horizon and scoring identity", async () => {
        const preregistration = await createProtocol();
        const observations: WalkForwardObservation<number>[] = Array.from({ length: 20 }, (_, index) => ({
            observedAt: new Date(Date.UTC(2020, 0, index + 1)).toISOString(),
            value: index
        }));
        const horizons: number[] = [];
        const artifact = await executeP4WalkForwardValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            observations,
            target: {
                id: "mean-target",
                version: "1.0.0",
                fit: (training, horizon) => {
                    horizons.push(horizon);
                    return training.reduce((sum, item) => sum + item.value, 0) / training.length;
                }
            },
            scoringRule: {
                id: "absolute-error",
                version: "1.0.0",
                evaluate: (model, test, horizon) => {
                    horizons.push(horizon);
                    return Math.abs(model - test[0].value);
                }
            }
        });
        expect(artifact.stage).toBe("p4_walk_forward_validation");
        expect(artifact.result.evaluation.folds).toHaveLength(3);
        expect(artifact.result.aggregation).toBe("mean");
        expect(artifact.result.passed).toBe(true);
        expect(horizons.every(value => value === 2)).toBe(true);
    });

    it("rejects walk-forward target version drift", async () => {
        const preregistration = await createProtocol();
        const observations: WalkForwardObservation<number>[] = Array.from({ length: 20 }, (_, index) => ({
            observedAt: new Date(Date.UTC(2020, 0, index + 1)).toISOString(),
            value: index
        }));
        await expect(executeP4WalkForwardValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            observations,
            target: {
                id: "mean-target",
                version: "2.0.0",
                fit: training => training[0].value
            },
            scoringRule: {
                id: "absolute-error",
                version: "1.0.0",
                evaluate: () => 0
            }
        })).rejects.toThrow(/target identity\/version/i);
    });

    it("calibrates only on the preregistered calibration range and evaluates disjoint cases", async () => {
        const preregistration = await createProtocol();
        const observations = Array.from({ length: 20 }, (_, index) => ({
            actualCandidateId: "A",
            residual: index < 10 ? index + 1 : 0
        }));
        const artifact = await executeP4ConformalValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            observations,
            candidateUniverse: {
                id: "two-candidates",
                version: "1.0.0",
                candidates: [
                    { candidateId: "A", label: "Candidate A" },
                    { candidateId: "B", label: "Candidate B" }
                ]
            },
            scoring: {
                id: "absolute-residual",
                version: "1.0.0",
                calibrationScore: observation => observation.residual,
                candidateScore: (candidateId, observation) =>
                    candidateId === "A" ? observation.residual : observation.residual + 100
            }
        });
        expect(artifact.stage).toBe("p4_conformal_validation");
        expect(artifact.result.calibration.calibrationCount).toBe(10);
        expect(artifact.result.evaluation.evaluationCount).toBe(10);
        expect(artifact.result.formalCoverageClaim).toBe("no-formal-coverage-claim");
        expect(artifact.result.selectedCandidateIdsByCase).toHaveLength(10);
    });

    it("rejects conformal candidate-universe identity drift", async () => {
        const preregistration = await createProtocol();
        await expect(executeP4ConformalValidation({
            preregistration,
            datasetContentHash: "sha256:" + "a".repeat(64),
            contextHash: "sha256:" + "b".repeat(64),
            observations: Array.from({ length: 20 }, () => ({ actualCandidateId: "A", residual: 1 })),
            candidateUniverse: {
                id: "unregistered-candidates",
                version: "1.0.0",
                candidates: [{ candidateId: "A", label: "A" }]
            },
            scoring: {
                id: "absolute-residual",
                version: "1.0.0",
                calibrationScore: observation => observation.residual,
                candidateScore: () => 1
            }
        })).rejects.toThrow(/candidate-universe identity\/version/i);
    });
});

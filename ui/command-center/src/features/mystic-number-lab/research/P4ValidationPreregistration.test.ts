import { describe, expect, it } from "vitest";
import {
    createP4ValidationPreregistration,
    type P4ValidationPreregistrationInput
} from "./P4ValidationPreregistration";

function validInput(): P4ValidationPreregistrationInput {
    return {
        schemaVersion: 1,
        preregistrationId: "protocol-fixture",
        preregistrationVersion: "1.0.0",
        approvedAt: "2026-12-01T00:00:00.000Z",
        protocolReference: "test-only:reviewed-protocol-fixture",
        datasetContentHash: "sha256:" + "a".repeat(64),
        contextHash: "sha256:" + "b".repeat(64),
        eligibleDrawCount: 20,
        analysisWindow: { startInclusive: 0, endExclusive: 20 },
        sourceSequenceSelection: { stationId: "station-fixture", tierId: "tier-fixture", withinDrawPosition: 0 },
        nullValidation: {
            statisticId: "fixture-statistic",
            statisticVersion: "1.0.0",
            alternative: "greater",
            nullModels: [{
                modelId: "block-permutation",
                modelVersion: "1.0.0",
                seed: "fixture-seed",
                replicates: 1000,
                blockLength: 2,
                dependence: {
                    declared: true,
                    rationale: "Test fixture only; not a production scientific justification."
                }
            }],
            familyId: "fixture-family",
            familyTestIds: ["fixture-statistic"],
            multiplicityMethod: "holm",
            alpha: 0.05
        },
        walkForward: {
            evaluationId: "fixture-walk-forward",
            evaluationVersion: "1.0.0",
            targetId: "fixture-target",
            targetVersion: "1.0.0",
            forecastHorizon: 1,
            scoringRuleId: "fixture-score",
            scoringRuleVersion: "1.0.0",
            scoreDirection: "lower-is-better",
            aggregation: "mean",
            passThreshold: 1,
            mode: "expanding",
            initialTrainingSize: 8,
            testWindowSize: 4,
            stepSize: 4
        },
        conformal: {
            evaluationId: "fixture-conformal",
            evaluationVersion: "1.0.0",
            candidateUniverseId: "fixture-candidates",
            candidateUniverseVersion: "1.0.0",
            nonconformityScoreId: "fixture-nonconformity",
            nonconformityScoreVersion: "1.0.0",
            alpha: 0.1,
            calibrationStartInclusive: 0,
            calibrationEndExclusive: 10,
            evaluationStartInclusive: 10,
            evaluationEndExclusive: 20,
            exchangeability: "not-assumed",
            rationale: "No formal marginal coverage claim is made for this fixture."
        }
    };
}

describe("P4ValidationPreregistration", () => {
    it("hashes and deeply freezes the exact explicit protocol without supplying defaults", async () => {
        const input = validInput();
        const result = await createP4ValidationPreregistration(input);
        expect(result.configurationHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.nullValidation.alpha).toBe(0.05);
        expect(result.walkForward.forecastHorizon).toBe(1);
        expect(result.conformal.exchangeability).toBe("not-assumed");
        expect(Object.isFrozen(result)).toBe(true);
        expect(Object.isFrozen(result.nullValidation)).toBe(true);
        expect(Object.isFrozen(result.nullValidation.nullModels)).toBe(true);
        expect(input).not.toBe(result);
    });

    it("rejects dataset or context identities that are not SHA-256 digests", async () => {
        await expect(createP4ValidationPreregistration({
            ...validInput(),
            datasetContentHash: "not-a-hash"
        })).rejects.toThrow(/SHA-256/i);
    });

    it("requires explicit null-model assumptions and rejects unknown models", async () => {
        const base = validInput();
        const missingDeclaration = {
            ...base,
            nullValidation: {
                ...base.nullValidation,
                nullModels: [{
                    modelId: "block-permutation",
                    modelVersion: "1.0.0",
                    seed: "fixture-seed",
                    replicates: 1000,
                    blockLength: 2,
                    dependence: { declared: false, rationale: "not justified" }
                }]
            }
        } as unknown as P4ValidationPreregistrationInput;
        await expect(createP4ValidationPreregistration(missingDeclaration))
            .rejects.toThrow(/explicit dependence declaration/i);

        const unknownModel = {
            ...base,
            nullValidation: {
                ...base.nullValidation,
                nullModels: [{
                    modelId: "invented-model",
                    modelVersion: "1.0.0",
                    seed: "fixture-seed",
                    replicates: 1000,
                    dependence: { declared: true, rationale: "fixture" }
                }]
            }
        } as unknown as P4ValidationPreregistrationInput;
        await expect(createP4ValidationPreregistration(unknownModel))
            .rejects.toThrow(/unregistered null model/i);
    });


    it("hashes the explicit source sequence selection and rejects malformed selectors", async () => {
        const base = validInput();
        const first = await createP4ValidationPreregistration(base);
        const otherSequence = await createP4ValidationPreregistration({
            ...base,
            sourceSequenceSelection: {
                ...base.sourceSequenceSelection,
                withinDrawPosition: 1
            }
        });
        expect(otherSequence.configurationHash).not.toBe(first.configurationHash);

        await expect(createP4ValidationPreregistration({
            ...base,
            sourceSequenceSelection: { ...base.sourceSequenceSelection, stationId: " " }
        })).rejects.toThrow(/stationId must be a non-empty string/i);
        await expect(createP4ValidationPreregistration({
            ...base,
            sourceSequenceSelection: { ...base.sourceSequenceSelection, withinDrawPosition: -1 }
        })).rejects.toThrow(/non-negative safe integer/i);
    });

    it("requires a fixed multiplicity family and valid alpha", async () => {
        const base = validInput();
        const duplicateIds = {
            ...base,
            nullValidation: { ...base.nullValidation, familyTestIds: ["same", "same"] }
        };
        await expect(createP4ValidationPreregistration(duplicateIds))
            .rejects.toThrow(/unique/i);

        const invalidAlpha = {
            ...base,
            nullValidation: { ...base.nullValidation, alpha: 1 }
        };
        await expect(createP4ValidationPreregistration(invalidAlpha))
            .rejects.toThrow(/strictly between/i);
    });

    it("rejects overlapping conformal calibration and evaluation partitions", async () => {
        const base = validInput();
        const input = {
            ...base,
            conformal: { ...base.conformal, evaluationStartInclusive: 9 }
        };
        await expect(createP4ValidationPreregistration(input))
            .rejects.toThrow(/ordered, non-overlapping/i);
    });

    it("rejects invalid walk-forward schedule before any execution is possible", async () => {
        const base = validInput();
        const input = {
            ...base,
            walkForward: { ...base.walkForward, stepSize: 2 }
        };
        await expect(createP4ValidationPreregistration(input))
            .rejects.toThrow(/schedule/i);
    });

    it("rejects non-canonical approval timestamps and analysis windows outside the dataset", async () => {
        await expect(createP4ValidationPreregistration({
            ...validInput(),
            approvedAt: "2026-12-01"
        })).rejects.toThrow(/canonical ISO timestamp/i);

        await expect(createP4ValidationPreregistration({
            ...validInput(),
            analysisWindow: { startInclusive: 0, endExclusive: 21 }
        })).rejects.toThrow(/inside eligibleDrawCount/i);
    });
});

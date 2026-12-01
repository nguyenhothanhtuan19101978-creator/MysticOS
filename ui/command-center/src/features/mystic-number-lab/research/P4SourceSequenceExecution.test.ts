import { describe, expect, it } from "vitest";
import { createP4SourceSequenceExecution } from "./P4SourceSequenceExecution";
import type { P4CanonicalSourceProjection } from "./P4SourceProjection";

const projection: P4CanonicalSourceProjection = Object.freeze({
    schemaVersion: 1,
    projectionId: "consensus-tier-position-sequences-v1",
    datasetId: "fixture-dataset",
    datasetContentHash: "sha256:" + "a".repeat(64),
    scopeId: "fixture-scope",
    window: { unit: "eligible-draws" as const, startInclusive: 0, endExclusive: 2 },
    eligibleDrawCount: 2,
    sequences: Object.freeze([Object.freeze({
        stationId: "station-fixture",
        tierId: "tier-fixture",
        withinDrawPosition: 1,
        observationCount: 2,
        observations: Object.freeze([
            Object.freeze({ sequenceIndex: 0, drawId: "draw-1", drawDate: "2026-11-29", value: "07" }),
            Object.freeze({ sequenceIndex: 1, drawId: "draw-2", drawDate: "2026-11-30", value: "12" })
        ])
    })])
});

const selection = Object.freeze({
    stationId: "station-fixture",
    tierId: "tier-fixture",
    withinDrawPosition: 1
});

describe("P4SourceSequenceExecution", () => {
    it("maps one selected canonical sequence into the null-validation observation contract", async () => {
        const execution = await createP4SourceSequenceExecution({
            stage: "p4_null_validation", projection, selection
        });
        expect(execution.observations).toEqual(["07", "12"]);
        expect(execution.mappingId).toBe("categorical-values-v1");
        expect(execution.sourceSequenceHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(execution.observationsHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(execution.executionContractHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(execution.sourceProjectionConsumption).toMatchObject({
            schemaVersion: 1,
            mappingId: "categorical-values-v1",
            sourceObservationHash: execution.observationsHash,
            sourceSequenceHash: execution.sourceSequenceHash,
            observationsHash: execution.observationsHash,
            executionContractHash: execution.executionContractHash
        });
        expect(Object.isFrozen(execution.sourceProjectionConsumption)).toBe(true);
        expect(Object.isFrozen(execution)).toBe(true);
        expect(Object.isFrozen(execution.observations)).toBe(true);
    });

    it("preserves chronological dates for walk-forward observations", async () => {
        const execution = await createP4SourceSequenceExecution({
            stage: "p4_walk_forward_validation", projection, selection
        });
        expect(execution.mappingId).toBe("dated-categorical-values-v1");
        expect(execution.observations).toEqual([
            { observedAt: "2026-11-29", value: "07" },
            { observedAt: "2026-11-30", value: "12" }
        ]);
    });

    it("maps conformal observations to actual candidate identifiers", async () => {
        const execution = await createP4SourceSequenceExecution({
            stage: "p4_conformal_validation", projection, selection
        });
        expect(execution.mappingId).toBe("actual-candidate-ids-v1");
        expect(execution.observations).toEqual([
            { actualCandidateId: "07" },
            { actualCandidateId: "12" }
        ]);
    });

    it("fails closed for an unselected station, tier or result position", async () => {
        await expect(createP4SourceSequenceExecution({
            stage: "p4_null_validation",
            projection,
            selection: { ...selection, withinDrawPosition: 0 }
        })).rejects.toThrow(/absent from the canonical projection/i);
        await expect(createP4SourceSequenceExecution({
            stage: "p4_null_validation",
            projection,
            selection: { ...selection, stationId: "other-station" }
        })).rejects.toThrow(/absent from the canonical projection/i);
    });

    it("rejects malformed sequence ordering before producing an execution receipt", async () => {
        const malformed = {
            ...projection,
            sequences: [{
                ...projection.sequences[0],
                observations: [
                    projection.sequences[0].observations[1],
                    projection.sequences[0].observations[0]
                ]
            }]
        } as unknown as P4CanonicalSourceProjection;
        await expect(createP4SourceSequenceExecution({
            stage: "p4_null_validation", projection: malformed, selection
        })).rejects.toThrow(/ordering or cardinality/i);
    });
});

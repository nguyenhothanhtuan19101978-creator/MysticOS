import { describe, expect, it } from "vitest";
import { validateDrawRecord } from "./validateDrawRecord";
import { validateLotteryDefinition } from "./validateLotteryDefinition";
import { validateResearchRequest } from "./validateResearchRequest";
import type { DrawRecord, LotteryDefinition, ResearchRequest } from "../contracts/MysticNumberLabContracts";

const definition: LotteryDefinition = {
    schemaVersion: 1, lotteryTypeId: "sample-6-49", regionId: "region-a", version: "1.0.0",
    displayName: "Sample 6/49", numberCount: 6, minNumber: 1, maxNumber: 49,
    allowDuplicates: false, orderMatters: false
};
const draw: DrawRecord = {
    schemaVersion: 1, drawId: "draw-001", lotteryTypeId: "sample-6-49", regionId: "region-a",
    definitionVersion: "1.0.0", drawAt: "2026-01-01T12:00:00Z",
    numbers: [1, 4, 9, 16, 25, 36],
    source: { sourceId: "official", sourceRecordId: "row-1", sourceHash: "sha256:abc" },
    importedAt: "2026-01-02T00:00:00Z", status: "pending"
};
const request: ResearchRequest = {
    schemaVersion: 1, requestId: "req-1", lotteryTypeId: "sample-6-49", regionId: "region-a",
    definitionVersion: "1.0.0", analysisAsOf: "2026-02-01T00:00:00Z", datasetVersion: "dataset-v1",
    dateRange: { from: "2026-01-01T00:00:00Z", to: "2026-01-31T23:59:59Z" },
    researchMode: "descriptive", methodIds: ["frequency"], validationPolicyVersion: "1.0.0"
};

describe("Mystic Number Lab validation", () => {
    it("accepts a valid lottery definition and rejects invalid ranges", () => {
        expect(validateLotteryDefinition(definition).valid).toBe(true);
        expect(validateLotteryDefinition({ ...definition, minNumber: 50 }).valid).toBe(false);
    });

    it("validates draw identity, range, cardinality, timestamp and provenance", () => {
        expect(validateDrawRecord(draw, definition).valid).toBe(true);
        expect(validateDrawRecord({ ...draw, regionId: "region-b" }, definition).valid).toBe(false);
        expect(validateDrawRecord({ ...draw, drawAt: "2026-01-01T12:00:00" }, definition).valid).toBe(false);
        expect(validateDrawRecord({ ...draw, numbers: [1, 1, 2, 3, 4, 5] }, definition).valid).toBe(false);
        expect(validateDrawRecord({ ...draw, source: { sourceId: "", sourceRecordId: "", sourceHash: "" } }, definition).valid).toBe(false);
    });

    it("preserves input numbers and object when validating", () => {
        const originalNumbers = [...draw.numbers];
        validateDrawRecord(draw, definition);
        expect(draw.numbers).toEqual(originalNumbers);
        expect(draw.numbers).toEqual([1, 4, 9, 16, 25, 36]);
    });

    it("isolates identical lottery formats across regions", () => {
        const otherRegion = { ...definition, regionId: "region-b" };
        expect(validateDrawRecord(draw, otherRegion).valid).toBe(false);
    });

    it("requires an exact registered definition and rejects future data beyond analysisAsOf", () => {
        expect(validateResearchRequest(request, [definition]).valid).toBe(true);
        expect(validateResearchRequest(request, []).valid).toBe(false);
        expect(validateResearchRequest({ ...request, dateRange: { ...request.dateRange, to: "2026-03-01T00:00:00Z" } }, [definition]).valid).toBe(false);
    });
});

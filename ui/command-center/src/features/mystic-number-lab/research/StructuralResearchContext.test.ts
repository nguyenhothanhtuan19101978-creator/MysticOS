import { describe, expect, it } from "vitest";
import type { DrawRecord } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import type {
    GenericResearchEligibilityResult,
    RegionalResearchEligibilityResult
} from "../validation/ResearchEligibility";
import {
    createGenericStructuralResearchContext,
    createRegionalStructuralResearchContext
} from "./StructuralResearchContext";

function genericDraw(index: number): DrawRecord {
    const drawId = "generic-" + index;
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: "generic-test",
        regionId: "region-a",
        definitionVersion: "1.0.0",
        drawAt: "2026-11-0" + index + "T18:00:00+07:00",
        numbers: [7, 8, 9],
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: "2026-11-30T19:00:00+07:00",
        status: "validated"
    };
}

function regionalDraw(index: number): RegionalLotteryDraw {
    const drawId = "regional-" + index;
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: "regional-test",
        issuerId: "issuer-a",
        issuanceId: "series-a",
        regionId: "south",
        definitionVersion: "2.0.0",
        drawDate: "2026-11-0" + index,
        stationId: "station-a",
        results: [
            { resultId: drawId + "-special", tierId: "special", ordinal: 1, value: "07" },
            { resultId: drawId + "-first", tierId: "first", ordinal: 1, value: "12" }
        ],
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: "2026-11-30T19:00:00+07:00",
        status: "validated"
    };
}

const genericEligibility: GenericResearchEligibilityResult = {
    eligibleDraws: [genericDraw(1), genericDraw(2), genericDraw(3)],
    scope: {
        domain: "generic",
        lotteryTypeId: "generic-test",
        regionId: "region-a",
        definitionVersion: "1.0.0"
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
    policyVersion: "p3-validated-only-v1",
    datasetIdentity: {
        datasetVersion: "dataset-1",
        lotteryTypeId: "generic-test",
        regionId: "region-a",
        definitionVersion: "1.0.0",
        drawCount: 3,
        contentHash: "sha256:" + "a".repeat(64)
    },
    suppliedDrawCount: 3,
    eligibleDrawCount: 3,
    completeness: {
        suppliedDrawCount: 3,
        eligibleDrawCount: 3,
        calendarDateGaps: [{ after: "2026-11-01", before: "2026-11-03", missingCalendarDays: 1 }],
        limitations: ["Calendar gaps are metadata only."]
    }
};

const regionalEligibility: RegionalResearchEligibilityResult = {
    eligibleDraws: [regionalDraw(1), regionalDraw(2)],
    scope: {
        domain: "regional",
        lotteryTypeId: "regional-test",
        issuerId: "issuer-a",
        issuanceId: "series-a",
        regionId: "south",
        definitionVersion: "2.0.0",
        stationId: "station-a",
        tierIds: ["special"]
    },
    symbolEncoding: {
        domain: "regional",
        kind: "exact-digit-string",
        preservesLeadingZeroes: true
    },
    observationOrdering: {
        domain: "regional",
        field: "drawDate",
        direction: "ascending",
        tieBreak: "none"
    },
    policyVersion: "p3-validated-only-v1",
    datasetIdentity: {
        datasetVersion: "regional-dataset-1",
        lotteryTypeId: "regional-test",
        issuerId: "issuer-a",
        issuanceId: "series-a",
        regionId: "south",
        definitionVersion: "2.0.0",
        stationId: "station-a",
        tierIds: ["special"],
        drawCount: 2,
        resultCount: 4,
        contentHash: "sha256:" + "b".repeat(64)
    },
    suppliedDrawCount: 2,
    eligibleDrawCount: 2,
    completeness: {
        suppliedDrawCount: 2,
        eligibleDrawCount: 2,
        calendarDateGaps: [],
        limitations: ["No missing observations are inferred."]
    }
};

const method = { methodId: "symbolic-entropy", methodVersion: "1.0.0" };

describe("StructuralResearchContext", () => {
    it("creates a generic context with a bounded eligible-draw window and explicit method identity", () => {
        const context = createGenericStructuralResearchContext({
            eligibility: genericEligibility,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement"
        });

        expect(context).toMatchObject({
            schemaVersion: 1,
            domain: "generic",
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement",
            validationPolicyVersion: "p3-validated-only-v1",
            eligibleDrawCount: 3,
            windowObservationCount: 2,
            datasetIdentity: genericEligibility.datasetIdentity
        });
    });

    it("creates a regional context without erasing station, tier or exact-string encoding", () => {
        const context = createRegionalStructuralResearchContext({
            eligibility: regionalEligibility,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "exploratory"
        });

        expect(context.domain).toBe("regional");
        expect(context.scope).toMatchObject({
            issuerId: "issuer-a",
            issuanceId: "series-a",
            stationId: "station-a",
            tierIds: ["special"]
        });
        expect(context.symbolEncoding).toEqual({
            domain: "regional",
            kind: "exact-digit-string",
            preservesLeadingZeroes: true
        });
    });


    it("rejects eligibility metadata when the supplied and eligible draw counts disagree with actual records", () => {
        const mismatched = {
            ...genericEligibility,
            eligibleDraws: genericEligibility.eligibleDraws.slice(0, 2)
        } as GenericResearchEligibilityResult;

        expect(() => createGenericStructuralResearchContext({
            eligibility: mismatched,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement"
        })).toThrow(/completeness|draw counts/i);
    });

    it("rejects unsupported research stages at runtime", () => {
        expect(() => createGenericStructuralResearchContext({
            eligibility: genericEligibility,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
            observationUnit: "eligible-draw",
            researchStage: "unregistered_stage" as never
        })).toThrow(/researchStage/i);
    });

    it("rejects a regional result count that differs from the actual prize rows", () => {
        const mismatched = {
            ...regionalEligibility,
            datasetIdentity: {
                ...regionalEligibility.datasetIdentity!,
                resultCount: 3
            }
        } as RegionalResearchEligibilityResult;

        expect(() => createRegionalStructuralResearchContext({
            eligibility: mismatched,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "exploratory"
        })).toThrow(/resultCount|result rows/i);
    });

    it("requires a dataset identity so every structural measurement is reproducible", () => {
        const withoutIdentity = {
            ...genericEligibility,
            datasetIdentity: undefined
        };
        expect(() => createGenericStructuralResearchContext({
            eligibility: withoutIdentity as GenericResearchEligibilityResult,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement"
        })).toThrow(/dataset identity/i);
    });

    it.each([
        { startInclusive: -1, endExclusive: 1 },
        { startInclusive: 1, endExclusive: 1 },
        { startInclusive: 0, endExclusive: 4 }
    ])("rejects invalid or out-of-range windows: %o", window => {
        expect(() => createGenericStructuralResearchContext({
            eligibility: genericEligibility,
            method,
            window: { unit: "eligible-draws", ...window },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement"
        })).toThrow(/window/i);
    });

    it("rejects empty method identity and observation unit", () => {
        expect(() => createGenericStructuralResearchContext({
            eligibility: genericEligibility,
            method: { methodId: " ", methodVersion: "1.0.0" },
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement"
        })).toThrow(/method/i);

        expect(() => createGenericStructuralResearchContext({
            eligibility: genericEligibility,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 1 },
            observationUnit: " ",
            researchStage: "descriptive_measurement"
        })).toThrow(/observationUnit/i);
    });

    it("copies nested metadata and does not mutate caller-owned eligibility data", () => {
        const originalGaps = genericEligibility.completeness.calendarDateGaps;
        const originalScope = genericEligibility.scope;
        const context = createGenericStructuralResearchContext({
            eligibility: genericEligibility,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 3 },
            observationUnit: "eligible-draw",
            researchStage: "descriptive_measurement"
        });

        expect(context.scope).not.toBe(originalScope);
        expect(context.completeness.calendarDateGaps).not.toBe(originalGaps);
        expect(context.completeness.calendarDateGaps[0]).not.toBe(originalGaps[0]);
        expect(genericEligibility.scope).toBe(originalScope);
        expect(genericEligibility.completeness.calendarDateGaps).toBe(originalGaps);
    });

    it("rejects a regional identity whose selected tiers differ from the eligibility scope", () => {
        const mismatched = {
            ...regionalEligibility,
            datasetIdentity: {
                ...regionalEligibility.datasetIdentity!,
                tierIds: ["first"]
            }
        } as RegionalResearchEligibilityResult;

        expect(() => createRegionalStructuralResearchContext({
            eligibility: mismatched,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "exploratory"
        })).toThrow(/identity|scope/i);
    });

    it("accepts equivalent tier sets regardless of identity ordering", () => {
        const reordered = {
            ...regionalEligibility,
            scope: { ...regionalEligibility.scope, tierIds: ["special", "first"] },
            datasetIdentity: {
                ...regionalEligibility.datasetIdentity!,
                tierIds: ["first", "special"],
                resultCount: 4
            }
        } as RegionalResearchEligibilityResult;

        expect(() => createRegionalStructuralResearchContext({
            eligibility: reordered,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "exploratory"
        })).not.toThrow();
    });

    it("keeps regional identity and scope validation distinct", () => {
        const mismatched = {
            ...regionalEligibility,
            datasetIdentity: {
                ...regionalEligibility.datasetIdentity!,
                stationId: "station-b"
            }
        } as RegionalResearchEligibilityResult;

        expect(() => createRegionalStructuralResearchContext({
            eligibility: mismatched,
            method,
            window: { unit: "eligible-draws", startInclusive: 0, endExclusive: 2 },
            observationUnit: "eligible-draw",
            researchStage: "exploratory"
        })).toThrow(/identity|scope/i);
    });
});

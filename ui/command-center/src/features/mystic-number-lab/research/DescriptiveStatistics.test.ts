import { describe, expect, it } from "vitest";
import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import { analyzeGenericFrequencies, analyzeRegionalFrequencies } from "./DescriptiveStatistics";

const genericDefinition: LotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "generic-test",
    regionId: "region-a",
    version: "1.0.0",
    displayName: "Generic test",
    numberCount: 3,
    minNumber: 0,
    maxNumber: 99,
    allowDuplicates: true,
    orderMatters: false
};

function genericDraw(drawId: string, drawAt: string, numbers: readonly number[], status: DrawRecord["status"] = "validated"): DrawRecord {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: genericDefinition.lotteryTypeId,
        regionId: genericDefinition.regionId,
        definitionVersion: genericDefinition.version,
        drawAt,
        numbers,
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:test" },
        importedAt: "2026-11-01T12:00:00+07:00",
        status
    };
}

const regionalDefinition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional test",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "multiple",
    definitionSource: { sourceId: "official", sourceRecordId: "definition-a", sourceHash: "sha256:def" },
    prizeTiers: [
        { tierId: "special", displayName: "Special", digitLength: 2, resultCount: 1 },
        { tierId: "first", displayName: "First", digitLength: 2, resultCount: 1 }
    ]
};

function regionalDraw(
    drawId: string,
    drawDate: string,
    stationId: string,
    values: readonly [string, string],
    status: RegionalLotteryDraw["status"] = "validated"
): RegionalLotteryDraw {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: regionalDefinition.lotteryTypeId,
        issuerId: regionalDefinition.issuerId,
        issuanceId: regionalDefinition.issuanceId,
        regionId: regionalDefinition.regionId,
        definitionVersion: regionalDefinition.version,
        drawDate,
        stationId,
        results: [
            { resultId: drawId + "-special", tierId: "special", ordinal: 1, value: values[0] },
            { resultId: drawId + "-first", tierId: "first", ordinal: 1, value: values[1] }
        ],
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: drawDate + "T18:00:00+07:00",
        status
    };
}

describe("DescriptiveStatistics", () => {
    describe("generic draw frequencies", () => {
        it("separates draw presence from raw occurrences when duplicates are allowed", () => {
            const result = analyzeGenericFrequencies({
                definition: genericDefinition,
                draws: [
                    genericDraw("draw-1", "2026-11-01T18:00:00+07:00", [7, 7, 9]),
                    genericDraw("draw-2", "2026-11-02T18:00:00+07:00", [7, 8, 9])
                ]
            });

            expect(result.eligibleDrawCount).toBe(2);
            expect(result.eligibleOccurrenceCount).toBe(6);
            expect(result.metrics.find(metric => metric.value === 7)).toMatchObject({
                drawPresenceCount: 2,
                occurrenceCount: 3,
                drawPresenceRate: 1,
                occurrenceRate: 0.5
            });
        });

        it("excludes pending and rejected draws from every denominator and numerator", () => {
            const result = analyzeGenericFrequencies({
                definition: genericDefinition,
                draws: [
                    genericDraw("valid", "2026-11-01T18:00:00+07:00", [7, 8, 9]),
                    genericDraw("pending", "2026-11-02T18:00:00+07:00", [7, 7, 7], "pending"),
                    genericDraw("rejected", "2026-11-03T18:00:00+07:00", [7, 7, 7], "rejected")
                ]
            });

            expect(result.eligibleDrawCount).toBe(1);
            expect(result.eligibleOccurrenceCount).toBe(3);
            expect(result.metrics.find(metric => metric.value === 7)).toMatchObject({
                drawPresenceCount: 1,
                occurrenceCount: 1
            });
        });

        it("rejects mixed lottery, region or definition-version scope instead of silently pooling", () => {
            const mismatched = {
                ...genericDraw("other", "2026-11-02T18:00:00+07:00", [7, 8, 9]),
                regionId: "region-b"
            };
            expect(() => analyzeGenericFrequencies({
                definition: genericDefinition,
                draws: [genericDraw("valid", "2026-11-01T18:00:00+07:00", [7, 8, 9]), mismatched]
            })).toThrow(/scope|definition|region/i);
        });
    });

    describe("regional result frequencies", () => {
        it("counts result-row occurrences separately from distinct-draw presence and preserves leading zeroes", () => {
            const result = analyzeRegionalFrequencies({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special", "first"],
                draws: [
                    regionalDraw("draw-1", "2026-11-01", "station-a", ["07", "07"]),
                    regionalDraw("draw-2", "2026-11-02", "station-a", ["07", "12"])
                ]
            });

            expect(result.eligibleDrawCount).toBe(2);
            expect(result.eligibleResultCount).toBe(4);
            expect(result.metrics.find(metric => metric.value === "07")).toMatchObject({
                drawPresenceCount: 2,
                resultOccurrenceCount: 3,
                drawPresenceRate: 1,
                resultOccurrenceRate: 0.75
            });
        });

        it("isolates station and prize-tier scope rather than pooling other stations or tiers", () => {
            const result = analyzeRegionalFrequencies({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("a-1", "2026-11-01", "station-a", ["07", "07"]),
                    regionalDraw("b-1", "2026-11-01", "station-b", ["07", "07"])
                ]
            });

            expect(result.eligibleDrawCount).toBe(1);
            expect(result.eligibleResultCount).toBe(1);
            expect(result.metrics.find(metric => metric.value === "07")).toMatchObject({
                drawPresenceCount: 1,
                resultOccurrenceCount: 1
            });
        });

        it("excludes non-validated regional draws", () => {
            const result = analyzeRegionalFrequencies({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special", "first"],
                draws: [
                    regionalDraw("valid", "2026-11-01", "station-a", ["07", "12"]),
                    regionalDraw("pending", "2026-11-02", "station-a", ["07", "07"], "pending"),
                    regionalDraw("rejected", "2026-11-03", "station-a", ["07", "07"], "rejected")
                ]
            });

            expect(result.eligibleDrawCount).toBe(1);
            expect(result.eligibleResultCount).toBe(2);
            expect(result.metrics.find(metric => metric.value === "07")).toMatchObject({
                drawPresenceCount: 1,
                resultOccurrenceCount: 1
            });
        });
    });
});

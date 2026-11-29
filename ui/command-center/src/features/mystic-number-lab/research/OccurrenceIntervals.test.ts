import { describe, expect, it } from "vitest";
import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import {
    analyzeGenericOccurrenceIntervals,
    analyzeRegionalOccurrenceIntervals
} from "./OccurrenceIntervals";

const genericDefinition: LotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "generic-interval-test",
    regionId: "region-a",
    version: "1.0.0",
    displayName: "Generic interval test",
    numberCount: 3,
    minNumber: 0,
    maxNumber: 99,
    allowDuplicates: true,
    orderMatters: false
};

function genericDraw(
    drawId: string,
    drawAt: string,
    numbers: readonly number[],
    status: DrawRecord["status"] = "validated"
): DrawRecord {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: genericDefinition.lotteryTypeId,
        regionId: genericDefinition.regionId,
        definitionVersion: genericDefinition.version,
        drawAt,
        numbers,
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: "2026-11-01T12:00:00+07:00",
        status
    };
}

const regionalDefinition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-interval-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional interval test",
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

describe("OccurrenceIntervals", () => {
    describe("generic draw-index intervals", () => {
        it("sorts chronologically and reports occurrence indices, completed gaps and trailing gap", () => {
            const draws = [
                genericDraw("draw-4", "2026-11-04T18:00:00+07:00", [7, 8, 9]),
                genericDraw("draw-1", "2026-11-01T18:00:00+07:00", [7, 8, 9]),
                genericDraw("draw-3", "2026-11-03T18:00:00+07:00", [1, 2, 3]),
                genericDraw("draw-2", "2026-11-02T18:00:00+07:00", [1, 2, 3])
            ];

            const result = analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws,
                value: 7
            });

            expect(result).toMatchObject({
                observationUnit: "draw-index",
                occurrenceIndices: [0, 3],
                completedIntervals: [3],
                trailingGap: 0,
                neverObserved: false,
                eligibleObservationCount: 4
            });
        });

        it("reports consecutive occurrences with a one-draw interval", () => {
            const result = analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws: [
                    genericDraw("draw-1", "2026-11-01T18:00:00+07:00", [7, 8, 9]),
                    genericDraw("draw-2", "2026-11-02T18:00:00+07:00", [7, 8, 9])
                ],
                value: 7
            });

            expect(result).toMatchObject({
                occurrenceIndices: [0, 1],
                completedIntervals: [1],
                trailingGap: 0,
                neverObserved: false
            });
        });

        it("reports a single occurrence without inventing a completed interval", () => {
            const result = analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws: [
                    genericDraw("draw-1", "2026-11-01T18:00:00+07:00", [1, 2, 3]),
                    genericDraw("draw-2", "2026-11-02T18:00:00+07:00", [7, 8, 9]),
                    genericDraw("draw-3", "2026-11-03T18:00:00+07:00", [1, 2, 3])
                ],
                value: 7
            });

            expect(result).toMatchObject({
                occurrenceIndices: [1],
                completedIntervals: [],
                trailingGap: 1,
                neverObserved: false
            });
        });

        it("represents a never-observed value explicitly", () => {
            const result = analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws: [
                    genericDraw("draw-1", "2026-11-01T18:00:00+07:00", [1, 2, 3]),
                    genericDraw("draw-2", "2026-11-02T18:00:00+07:00", [4, 5, 6])
                ],
                value: 7
            });

            expect(result).toMatchObject({
                occurrenceIndices: [],
                completedIntervals: [],
                trailingGap: null,
                neverObserved: true
            });
        });

        it("excludes pending and rejected draws from the observation sequence", () => {
            const result = analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws: [
                    genericDraw("valid-1", "2026-11-01T18:00:00+07:00", [7, 8, 9]),
                    genericDraw("pending", "2026-11-02T18:00:00+07:00", [1, 2, 3], "pending"),
                    genericDraw("rejected", "2026-11-03T18:00:00+07:00", [7, 8, 9], "rejected"),
                    genericDraw("valid-2", "2026-11-04T18:00:00+07:00", [1, 2, 3])
                ],
                value: 7
            });

            expect(result).toMatchObject({
                eligibleObservationCount: 2,
                occurrenceIndices: [0],
                trailingGap: 1
            });
        });

        it("rejects distinct draws with the same parsed instant", () => {
            expect(() => analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws: [
                    genericDraw("draw-a", "2026-11-01T11:00:00Z", [7, 8, 9]),
                    genericDraw("draw-b", "2026-11-01T18:00:00+07:00", [1, 2, 3])
                ],
                value: 7
            })).toThrow(/same instant|ambiguous|sequence/i);
        });

        it("does not mutate the input array or its records", () => {
            const draws = [
                genericDraw("draw-2", "2026-11-02T18:00:00+07:00", [7, 8, 9]),
                genericDraw("draw-1", "2026-11-01T18:00:00+07:00", [1, 2, 3])
            ];
            const before = structuredClone(draws);

            analyzeGenericOccurrenceIntervals({
                definition: genericDefinition,
                draws,
                value: 7
            });

            expect(draws).toEqual(before);
        });
    });

    describe("regional occurrence intervals", () => {
        it("isolates the selected station and prize tiers", () => {
            const result = analyzeRegionalOccurrenceIntervals({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("a-1", "2026-11-01", "station-a", ["07", "12"]),
                    regionalDraw("b-1", "2026-11-02", "station-b", ["07", "07"]),
                    regionalDraw("a-2", "2026-11-03", "station-a", ["12", "07"])
                ],
                value: "07",
                intervalUnit: "draw-index"
            });

            expect(result).toMatchObject({
                observationUnit: "draw-index",
                occurrenceIndices: [0],
                completedIntervals: [],
                trailingGap: 1,
                neverObserved: false,
                eligibleObservationCount: 2,
                stationId: "station-a",
                tierIds: ["special"]
            });
        });

        it("calculates calendar-day gaps only when explicitly requested", () => {
            const result = analyzeRegionalOccurrenceIntervals({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("draw-1", "2026-11-01", "station-a", ["07", "12"]),
                    regionalDraw("draw-2", "2026-11-03", "station-a", ["12", "12"]),
                    regionalDraw("draw-3", "2026-11-06", "station-a", ["07", "12"])
                ],
                value: "07",
                intervalUnit: "calendar-day"
            });

            expect(result).toMatchObject({
                observationUnit: "calendar-day",
                occurrenceIndices: [0, 2],
                completedIntervals: [5],
                trailingGap: 0,
                neverObserved: false
            });
        });

        it("rejects two draws for the same station on the same local date", () => {
            expect(() => analyzeRegionalOccurrenceIntervals({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("draw-a", "2026-11-01", "station-a", ["07", "12"]),
                    regionalDraw("draw-b", "2026-11-01", "station-a", ["12", "07"])
                ],
                value: "07",
                intervalUnit: "draw-index"
            })).toThrow(/same date|ambiguous|sequence/i);
        });

        it("allows different stations on the same date without combining their streams", () => {
            const result = analyzeRegionalOccurrenceIntervals({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("draw-a", "2026-11-01", "station-a", ["07", "12"]),
                    regionalDraw("draw-b", "2026-11-01", "station-b", ["07", "12"])
                ],
                value: "07",
                intervalUnit: "draw-index"
            });

            expect(result).toMatchObject({
                occurrenceIndices: [0],
                eligibleObservationCount: 1,
                stationId: "station-a"
            });
        });

        it("preserves leading zeroes when matching regional values", () => {
            const result = analyzeRegionalOccurrenceIntervals({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("draw-1", "2026-11-01", "station-a", ["07", "12"]),
                    regionalDraw("draw-2", "2026-11-02", "station-a", ["70", "12"])
                ],
                value: "07",
                intervalUnit: "draw-index"
            });

            expect(result).toMatchObject({
                occurrenceIndices: [0],
                trailingGap: 1
            });
        });

        it("does not mutate regional input records", () => {
            const draws = [
                regionalDraw("draw-2", "2026-11-02", "station-a", ["07", "12"]),
                regionalDraw("draw-1", "2026-11-01", "station-a", ["12", "12"])
            ];
            const before = structuredClone(draws);

            analyzeRegionalOccurrenceIntervals({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws,
                value: "07",
                intervalUnit: "draw-index"
            });

            expect(draws).toEqual(before);
        });
    });
});

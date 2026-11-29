import { describe, expect, it } from "vitest";
import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import {
    analyzeGenericOccurrenceStreaks,
    analyzeRegionalOccurrenceStreaks
} from "./OccurrenceStreaks";

const genericDefinition: LotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "generic-streak-test",
    regionId: "region-a",
    version: "1.0.0",
    displayName: "Generic streak test",
    numberCount: 3,
    minNumber: 0,
    maxNumber: 99,
    allowDuplicates: true,
    orderMatters: false
};

function genericDraw(
    drawId: string,
    day: number,
    numbers: readonly number[],
    status: DrawRecord["status"] = "validated"
): DrawRecord {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: genericDefinition.lotteryTypeId,
        regionId: genericDefinition.regionId,
        definitionVersion: genericDefinition.version,
        drawAt: `2026-11-${String(day).padStart(2, "0")}T18:00:00+07:00`,
        numbers,
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: "2026-11-01T12:00:00+07:00",
        status
    };
}

const regionalDefinition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-streak-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional streak test",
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
    day: number,
    stationId: string,
    values: readonly [string, string],
    status: RegionalLotteryDraw["status"] = "validated"
): RegionalLotteryDraw {
    const drawDate = `2026-11-${String(day).padStart(2, "0")}`;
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

describe("OccurrenceStreaks", () => {
    describe("generic draw-level streaks", () => {
        it("reports all-present and all-absent sequences", () => {
            const present = analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    genericDraw("p-1", 1, [7, 8, 9]),
                    genericDraw("p-2", 2, [7, 8, 9]),
                    genericDraw("p-3", 3, [7, 8, 9])
                ],
                value: 7
            });
            const absent = analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    genericDraw("a-1", 1, [1, 2, 3]),
                    genericDraw("a-2", 2, [1, 2, 3]),
                    genericDraw("a-3", 3, [1, 2, 3])
                ],
                value: 7
            });

            expect(present).toMatchObject({
                eligibleObservationCount: 3,
                longestPresenceStreak: 3,
                longestAbsenceStreak: 0,
                runs: [{ state: "present", startIndex: 0, endIndex: 2, length: 3, segmentIndex: 0 }]
            });
            expect(absent).toMatchObject({
                eligibleObservationCount: 3,
                longestPresenceStreak: 0,
                longestAbsenceStreak: 3,
                runs: [{ state: "absent", startIndex: 0, endIndex: 2, length: 3, segmentIndex: 0 }]
            });
        });

        it("reports alternating runs and the longest presence and absence streaks", () => {
            const result = analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    genericDraw("d-1", 1, [7, 8, 9]),
                    genericDraw("d-2", 2, [1, 2, 3]),
                    genericDraw("d-3", 3, [7, 8, 9]),
                    genericDraw("d-4", 4, [1, 2, 3]),
                    genericDraw("d-5", 5, [1, 2, 3]),
                    genericDraw("d-6", 6, [7, 8, 9])
                ],
                value: 7
            });

            expect(result.runs.map(run => [run.state, run.startIndex, run.endIndex, run.length])).toEqual([
                ["present", 0, 0, 1],
                ["absent", 1, 1, 1],
                ["present", 2, 2, 1],
                ["absent", 3, 4, 2],
                ["present", 5, 5, 1]
            ]);
            expect(result.longestPresenceStreak).toBe(1);
            expect(result.longestAbsenceStreak).toBe(2);
            expect(result.currentStreak).toMatchObject({ state: "present", startIndex: 5, endIndex: 5, length: 1 });
        });

        it("sorts by instant and reports leading and trailing runs", () => {
            const result = analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    genericDraw("d-4", 4, [1, 2, 3]),
                    genericDraw("d-1", 1, [1, 2, 3]),
                    genericDraw("d-3", 3, [7, 8, 9]),
                    genericDraw("d-2", 2, [1, 2, 3])
                ],
                value: 7
            });

            expect(result.runs.map(run => [run.state, run.startIndex, run.endIndex, run.length])).toEqual([
                ["absent", 0, 1, 2],
                ["present", 2, 2, 1],
                ["absent", 3, 3, 1]
            ]);
            expect(result.currentStreak).toMatchObject({ state: "absent", length: 1 });
        });

        it("does not bridge a pending or rejected record and never counts it as absence", () => {
            const result = analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    genericDraw("valid-1", 1, [7, 8, 9]),
                    genericDraw("pending", 2, [7, 8, 9], "pending"),
                    genericDraw("valid-2", 3, [7, 8, 9]),
                    genericDraw("rejected", 4, [1, 2, 3], "rejected"),
                    genericDraw("valid-3", 5, [1, 2, 3])
                ],
                value: 7
            });

            expect(result.eligibleObservationCount).toBe(3);
            expect(result.runs).toEqual([
                { state: "present", startIndex: 0, endIndex: 0, length: 1, segmentIndex: 0 },
                { state: "present", startIndex: 1, endIndex: 1, length: 1, segmentIndex: 1 },
                { state: "absent", startIndex: 2, endIndex: 2, length: 1, segmentIndex: 2 }
            ]);
            expect(result.longestPresenceStreak).toBe(1);
            expect(result.longestAbsenceStreak).toBe(1);
            expect(result.currentStreak).toMatchObject({ state: "absent", startIndex: 2, endIndex: 2, length: 1 });
        });

        it("does not turn missing calendar dates into absent trials", () => {
            const result = analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    genericDraw("d-1", 1, [7, 8, 9]),
                    genericDraw("d-5", 5, [7, 8, 9])
                ],
                value: 7
            });

            expect(result.eligibleObservationCount).toBe(2);
            expect(result.runs).toEqual([
                { state: "present", startIndex: 0, endIndex: 1, length: 2, segmentIndex: 0 }
            ]);
        });

        it("returns an empty summary for no draws and rejects ambiguous instants", () => {
            expect(analyzeGenericOccurrenceStreaks({
                definition: genericDefinition, draws: [], value: 7
            })).toMatchObject({
                eligibleObservationCount: 0,
                runs: [],
                longestPresenceStreak: 0,
                longestAbsenceStreak: 0,
                currentStreak: null
            });

            expect(() => analyzeGenericOccurrenceStreaks({
                definition: genericDefinition,
                draws: [
                    { ...genericDraw("d-a", 1, [7, 8, 9]), drawAt: "2026-11-01T11:00:00Z" },
                    { ...genericDraw("d-b", 1, [1, 2, 3]), drawAt: "2026-11-01T18:00:00+07:00" }
                ],
                value: 7
            })).toThrow(/same instant|ambiguous|sequence/i);
        });

        it("does not mutate its input records", () => {
            const draws = [genericDraw("d-2", 2, [7, 8, 9]), genericDraw("d-1", 1, [1, 2, 3])];
            const before = structuredClone(draws);
            analyzeGenericOccurrenceStreaks({ definition: genericDefinition, draws, value: 7 });
            expect(draws).toEqual(before);
        });
    });

    describe("regional draw-level streaks", () => {
        it("isolates the selected station and tier scope", () => {
            const result = analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("a-1", 1, "station-a", ["07", "12"]),
                    regionalDraw("b-2", 2, "station-b", ["12", "12"]),
                    regionalDraw("a-3", 3, "station-a", ["07", "12"]),
                    regionalDraw("a-4", 4, "station-a", ["12", "12"])
                ],
                value: "07"
            });

            expect(result).toMatchObject({
                stationId: "station-a",
                tierIds: ["special"],
                eligibleObservationCount: 3,
                longestPresenceStreak: 2,
                longestAbsenceStreak: 1
            });
            expect(result.runs.map(run => [run.state, run.length])).toEqual([
                ["present", 2],
                ["absent", 1]
            ]);
        });

        it("counts a draw containing duplicate matching prize rows only once", () => {
            const result = analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special", "first"],
                draws: [
                    regionalDraw("d-1", 1, "station-a", ["07", "07"]),
                    regionalDraw("d-2", 2, "station-a", ["07", "12"])
                ],
                value: "07"
            });

            expect(result.eligibleObservationCount).toBe(2);
            expect(result.runs).toEqual([
                { state: "present", startIndex: 0, endIndex: 1, length: 2, segmentIndex: 0 }
            ]);
            expect(result.longestPresenceStreak).toBe(2);
        });

        it("preserves leading zeroes when matching regional values", () => {
            const result = analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("d-1", 1, "station-a", ["07", "12"]),
                    regionalDraw("d-2", 2, "station-a", ["70", "12"]),
                    regionalDraw("d-3", 3, "station-a", ["07", "12"])
                ],
                value: "07"
            });

            expect(result.runs.map(run => [run.state, run.length])).toEqual([
                ["present", 1],
                ["absent", 1],
                ["present", 1]
            ]);
        });

        it("does not bridge non-validated regional draws", () => {
            const result = analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("d-1", 1, "station-a", ["07", "12"]),
                    regionalDraw("d-2", 2, "station-a", ["07", "12"], "pending"),
                    regionalDraw("d-3", 3, "station-a", ["07", "12"])
                ],
                value: "07"
            });

            expect(result.eligibleObservationCount).toBe(2);
            expect(result.runs).toEqual([
                { state: "present", startIndex: 0, endIndex: 0, length: 1, segmentIndex: 0 },
                { state: "present", startIndex: 1, endIndex: 1, length: 1, segmentIndex: 1 }
            ]);
            expect(result.currentStreak).toMatchObject({ state: "present", startIndex: 1, endIndex: 1, length: 1 });
        });

        it("does not infer absence from missing local calendar dates", () => {
            const result = analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("d-1", 1, "station-a", ["07", "12"]),
                    regionalDraw("d-5", 5, "station-a", ["07", "12"])
                ],
                value: "07"
            });

            expect(result.runs).toEqual([
                { state: "present", startIndex: 0, endIndex: 1, length: 2, segmentIndex: 0 }
            ]);
        });

        it("rejects same-station same-date ambiguity and requires station scope", () => {
            expect(() => analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [
                    regionalDraw("d-a", 1, "station-a", ["07", "12"]),
                    regionalDraw("d-b", 1, "station-a", ["12", "12"])
                ],
                value: "07"
            })).toThrow(/same date|ambiguous|sequence/i);

            expect(() => analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                tierIds: ["special"],
                draws: [regionalDraw("d-1", 1, "station-a", ["07", "12"])],
                value: "07"
            })).toThrow(/stationId/i);
        });

        it("returns an empty summary and does not mutate regional inputs", () => {
            const draws = [regionalDraw("d-1", 1, "station-a", ["07", "12"])];
            const before = structuredClone(draws);
            const result = analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws: [],
                value: "07"
            });
            analyzeRegionalOccurrenceStreaks({
                definition: regionalDefinition,
                stationId: "station-a",
                tierIds: ["special"],
                draws,
                value: "07"
            });

            expect(result).toMatchObject({
                eligibleObservationCount: 0,
                runs: [],
                longestPresenceStreak: 0,
                longestAbsenceStreak: 0,
                currentStreak: null
            });
            expect(draws).toEqual(before);
        });
    });
});

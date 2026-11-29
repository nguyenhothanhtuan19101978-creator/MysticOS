import { describe, expect, it } from "vitest";
import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import {
    validateGenericResearchEligibility,
    validateRegionalResearchEligibility
} from "./ResearchEligibility";

const genericDefinition: LotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "generic-eligibility-test",
    regionId: "region-a",
    version: "1.0.0",
    displayName: "Generic eligibility test",
    numberCount: 3,
    minNumber: 0,
    maxNumber: 99,
    allowDuplicates: true,
    orderMatters: false
};

function genericDraw(
    drawId: string,
    status: DrawRecord["status"] = "validated"
): DrawRecord {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: genericDefinition.lotteryTypeId,
        regionId: genericDefinition.regionId,
        definitionVersion: genericDefinition.version,
        drawAt: (drawId === "g-2" ? "2026-11-02" : "2026-11-01") + "T18:00:00+07:00",
        numbers: [7, 8, 9],
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: "2026-11-01T19:00:00+07:00",
        status
    };
}

const regionalDefinition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-eligibility-test",
    issuerId: "issuer-a",
    issuanceId: "issuance-a",
    regionId: "south",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional eligibility test",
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
    status: RegionalLotteryDraw["status"] = "validated",
    stationId = "station-a"
): RegionalLotteryDraw {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: regionalDefinition.lotteryTypeId,
        issuerId: regionalDefinition.issuerId,
        issuanceId: regionalDefinition.issuanceId,
        regionId: regionalDefinition.regionId,
        definitionVersion: regionalDefinition.version,
        drawDate: "2026-11-01",
        stationId,
        results: [
            { resultId: drawId + "-special", tierId: "special", ordinal: 1, value: "07" },
            { resultId: drawId + "-first", tierId: "first", ordinal: 1, value: "12" }
        ],
        source: { sourceId: "official", sourceRecordId: drawId, sourceHash: "sha256:" + drawId },
        importedAt: "2026-11-01T19:00:00+07:00",
        status
    };
}

describe("ResearchEligibility", () => {
    describe("generic dataset", () => {
        it("accepts a non-empty dataset containing only validated draws", () => {
            const draws = [genericDraw("g-1"), genericDraw("g-2")];
            const result = validateGenericResearchEligibility({
                definition: genericDefinition,
                draws
            });

            expect(result.eligibleDraws).toEqual(draws);
            expect(result).toMatchObject({
                policyVersion: "p3-validated-only-v1",
                suppliedDrawCount: 2,
                eligibleDrawCount: 2
            });
        });

        it.each(["pending", "rejected"] as const)(
            "rejects the entire dataset when a draw is %s",
            status => {
                expect(() => validateGenericResearchEligibility({
                    definition: genericDefinition,
                    draws: [genericDraw("g-valid"), genericDraw("g-invalid", status)]
                })).toThrow(/validated|eligibility|status/i);
            }
        );

        it("rejects empty datasets, duplicate IDs and definition mismatches", () => {
            expect(() => validateGenericResearchEligibility({
                definition: genericDefinition,
                draws: []
            })).toThrow(/empty|at least one|draw/i);

            expect(() => validateGenericResearchEligibility({
                definition: genericDefinition,
                draws: [genericDraw("same"), genericDraw("same")]
            })).toThrow(/duplicate/i);

            expect(() => validateGenericResearchEligibility({
                definition: genericDefinition,
                draws: [{
                    ...genericDraw("wrong-scope"),
                    definitionVersion: "9.9.9"
                }]
            })).toThrow(/scope|definition|mismatch/i);
        });

        it("rejects structurally invalid records instead of silently excluding them", () => {
            expect(() => validateGenericResearchEligibility({
                definition: genericDefinition,
                draws: [{
                    ...genericDraw("bad"),
                    numbers: [7, 8]
                }]
            })).toThrow(/invalid|number|validation/i);
        });

        it("does not mutate supplied records", () => {
            const draws = [genericDraw("g-1"), genericDraw("g-2")];
            const before = structuredClone(draws);

            validateGenericResearchEligibility({ definition: genericDefinition, draws });

            expect(draws).toEqual(before);
        });
    });

    describe("regional dataset", () => {
        it("requires explicit station and tier scope and preserves exact digit strings", () => {
            const draws = [regionalDraw("r-1")];
            const result = validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws,
                stationId: "station-a",
                tierIds: ["special"]
            });

            expect(result.eligibleDraws).toEqual(draws);
            expect(result.eligibleDraws[0].results[0].value).toBe("07");
            expect(result).toMatchObject({
                policyVersion: "p3-validated-only-v1",
                scope: {
                    stationId: "station-a",
                    tierIds: ["special"]
                },
                suppliedDrawCount: 1,
                eligibleDrawCount: 1
            });
        });

        it.each(["pending", "rejected"] as const)(
            "rejects the entire regional dataset when a draw is %s",
            status => {
                expect(() => validateRegionalResearchEligibility({
                    definition: regionalDefinition,
                    draws: [regionalDraw("r-valid"), regionalDraw("r-invalid", status)],
                    stationId: "station-a",
                    tierIds: ["special"]
                })).toThrow(/validated|eligibility|status/i);
            }
        );

        it("rejects missing station, unknown tier, mixed station and empty scope", () => {
            expect(() => validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws: [regionalDraw("r-1")],
                tierIds: ["special"]
            })).toThrow(/station/i);

            expect(() => validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws: [regionalDraw("r-1")],
                stationId: "station-a",
                tierIds: ["unknown"]
            })).toThrow(/tier/i);

            expect(() => validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws: [regionalDraw("r-1"), regionalDraw("r-2", "validated", "station-b")],
                stationId: "station-a",
                tierIds: ["special"]
            })).toThrow(/station|scope/i);

            expect(() => validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws: [regionalDraw("r-1")],
                stationId: "station-a",
                tierIds: []
            })).toThrow(/tier|scope/i);
        });

        it("rejects duplicate draw IDs and malformed regional records", () => {
            expect(() => validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws: [regionalDraw("same"), regionalDraw("same")],
                stationId: "station-a",
                tierIds: ["special"]
            })).toThrow(/duplicate/i);

            expect(() => validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws: [{
                    ...regionalDraw("bad"),
                    results: [{
                        resultId: "bad-result",
                        tierId: "special",
                        ordinal: 1,
                        value: "7"
                    }, {
                        resultId: "bad-first",
                        tierId: "first",
                        ordinal: 1,
                        value: "12"
                    }]
                }],
                stationId: "station-a",
                tierIds: ["special"]
            })).toThrow(/invalid|digit|validation/i);
        });

        it("does not mutate supplied regional records or tier scope", () => {
            const draws = [regionalDraw("r-1")];
            const tierIds = ["special"];
            const beforeDraws = structuredClone(draws);
            const beforeTiers = [...tierIds];

            validateRegionalResearchEligibility({
                definition: regionalDefinition,
                draws,
                stationId: "station-a",
                tierIds
            });

            expect(draws).toEqual(beforeDraws);
            expect(tierIds).toEqual(beforeTiers);
        });
    });
});

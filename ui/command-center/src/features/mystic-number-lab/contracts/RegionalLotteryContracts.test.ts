import { describe, expect, it } from "vitest";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "./RegionalLotteryContracts";
import { validateRegionalLotteryDraw } from "../validation/validateRegionalLotteryDraw";
import { projectTwoDigitResults } from "../research/projectTwoDigitResults";

const definition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "traditional-vietnam",
    issuerId: "issuer-example",
    issuanceId: "north-series-2026",
    regionId: "north",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    definitionSource: {
        sourceId: "official-issuer",
        sourceRecordId: "regulation-2026",
        sourceHash: "sha256:example"
    },
    displayName: "Vietnam Traditional Lottery",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "single",
    prizeTiers: [
        { tierId: "special", displayName: "Special", digitLength: 6, resultCount: 1 },
        { tierId: "first", displayName: "First", digitLength: 6, resultCount: 1 }
    ]
};

const draw: RegionalLotteryDraw = {
    schemaVersion: 1,
    drawId: "north-2026-11-26",
    lotteryTypeId: "traditional-vietnam",
    issuerId: "issuer-example",
    issuanceId: "north-series-2026",
    regionId: "north",
    definitionVersion: "1.0.0",
    drawDate: "2026-11-26",
    results: [
        { resultId: "special-1", tierId: "special", ordinal: 1, value: "003821" },
        { resultId: "first-1", tierId: "first", ordinal: 1, value: "120045" }
    ],
    source: { sourceId: "official", sourceRecordId: "north-2026-11-26", sourceHash: "sha256:abc" },
    importedAt: "2026-11-26T12:00:00+07:00",
    status: "pending"
};

describe("regional lottery domain contracts", () => {
    it("validates region, station policy, prize tiers and provenance", () => {
        expect(validateRegionalLotteryDraw(draw, definition).valid).toBe(true);
        expect(validateRegionalLotteryDraw({ ...draw, regionId: "south" }, definition).valid).toBe(false);
        expect(validateRegionalLotteryDraw({ ...draw, results: draw.results.slice(0, 1) }, definition).valid).toBe(false);
    });

    it("rejects draws from another issuer or issuance", () => {
        expect(validateRegionalLotteryDraw({ ...draw, issuerId: "another-issuer" }, definition).valid).toBe(false);
        expect(validateRegionalLotteryDraw({ ...draw, issuanceId: "another-series" }, definition).valid).toBe(false);
    });

    it("rejects draw dates outside the selected definition's effective range", () => {
        const result = validateRegionalLotteryDraw({ ...draw, drawDate: "2025-12-31" }, definition);
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.some(issue => issue.code === "REGIONAL_DRAW_OUTSIDE_DEFINITION_EFFECTIVE_RANGE")).toBe(true);
        }
    });

    it("rejects prize values whose digit length differs from the tier definition", () => {
        const invalidDraw = {
            ...draw,
            results: [{ ...draw.results[0], value: "3821" }, draw.results[1]]
        };
        const result = validateRegionalLotteryDraw(invalidDraw, definition);
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.some(issue => issue.code === "PRIZE_VALUE_DIGIT_LENGTH_MISMATCH")).toBe(true);
        }
    });

    it("preserves the full prize value and projects its last two digits as strings", () => {
        const projected = projectTwoDigitResults(draw);
        expect(projected.map(item => item.value)).toEqual(["21", "45"]);
        expect(draw.results[0].value).toBe("003821");
    });

    it("preserves leading zeroes in the two-digit projection", () => {
        const zeroDraw = {
            ...draw,
            results: [{ resultId: "special-1", tierId: "special", ordinal: 1, value: "123400" }, draw.results[1]]
        };
        expect(projectTwoDigitResults(zeroDraw)[0].value).toBe("00");
    });

    it("requires a station identifier for multi-station regional draws", () => {
        const multiStationDefinition = { ...definition, regionId: "south" as const, stationPolicy: "multiple" as const };
        expect(validateRegionalLotteryDraw({ ...draw, regionId: "south" }, multiStationDefinition).valid).toBe(false);
        expect(validateRegionalLotteryDraw({ ...draw, regionId: "south", stationId: "station-a" }, multiStationDefinition).valid).toBe(true);
    });
});

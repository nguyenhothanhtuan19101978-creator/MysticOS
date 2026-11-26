import { describe, expect, it } from "vitest";
import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import { validateRegionalLotteryDefinition } from "./validateRegionalLotteryDefinition";

const definition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "traditional-vietnam",
    regionId: "north",
    version: "1.0.0",
    displayName: "Vietnam Traditional Lottery",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "single",
    prizeTiers: [
        { tierId: "special", displayName: "Special", digitLength: 6, resultCount: 1 },
        { tierId: "first", displayName: "First", digitLength: 5, resultCount: 1 }
    ]
};

describe("regional lottery definition validation", () => {
    it("accepts a well-formed versioned regional definition", () => {
        expect(validateRegionalLotteryDefinition(definition).valid).toBe(true);
    });

    it("rejects unsupported schema versions and invalid regions", () => {
        const result = validateRegionalLotteryDefinition({ ...definition, schemaVersion: 9, regionId: "east" });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.map(issue => issue.code)).toContain("UNSUPPORTED_REGIONAL_LOTTERY_DEFINITION_SCHEMA");
            expect(result.issues.map(issue => issue.code)).toContain("INVALID_REGIONAL_LOTTERY_REGION");
        }
    });

    it("rejects duplicate tier identifiers", () => {
        const result = validateRegionalLotteryDefinition({
            ...definition,
            prizeTiers: [definition.prizeTiers[0], definition.prizeTiers[0]]
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.some(issue => issue.code === "INVALID_OR_DUPLICATE_PRIZE_TIER_ID")).toBe(true);
        }
    });

    it("rejects non-positive digit lengths and result counts", () => {
        const result = validateRegionalLotteryDefinition({
            ...definition,
            prizeTiers: [{ tierId: "special", displayName: "Special", digitLength: 0, resultCount: 0 }]
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.map(issue => issue.code)).toContain("INVALID_PRIZE_TIER_DIGIT_LENGTH");
            expect(result.issues.map(issue => issue.code)).toContain("INVALID_PRIZE_TIER_RESULT_COUNT");
        }
    });

    it("requires at least one prize tier", () => {
        const result = validateRegionalLotteryDefinition({ ...definition, prizeTiers: [] });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.some(issue => issue.code === "EMPTY_REGIONAL_LOTTERY_PRIZE_TIERS")).toBe(true);
        }
    });
});

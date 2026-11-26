import { describe, expect, it } from "vitest";
import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import { validateRegionalLotteryDefinition } from "./validateRegionalLotteryDefinition";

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

    it("requires issuer, issuance, effective dates and source evidence", () => {
        const { valid: _valid, ...unused } = validateRegionalLotteryDefinition({
            ...definition,
            issuerId: "",
            issuanceId: "",
            effectiveFrom: "2026-02-30",
            effectiveTo: "2026-01-01",
            definitionSource: { sourceId: "", sourceRecordId: "", sourceHash: "" }
        });
        void unused;
        const result = validateRegionalLotteryDefinition({
            ...definition,
            issuerId: "",
            issuanceId: "",
            effectiveFrom: "2026-02-30",
            effectiveTo: "2026-01-01",
            definitionSource: { sourceId: "", sourceRecordId: "", sourceHash: "" }
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            const codes = result.issues.map(issue => issue.code);
            expect(codes).toContain("INVALID_REGIONAL_LOTTERY_DEFINITION_ID");
            expect(codes).toContain("INVALID_REGIONAL_DEFINITION_EFFECTIVE_FROM");
            expect(codes).toContain("REGIONAL_DEFINITION_EFFECTIVE_RANGE_INVALID");
            expect(codes).toContain("INVALID_REGIONAL_DEFINITION_SOURCE_FIELD");
        }
    });

    it("accepts a valid HTTPS source URL and rejects non-HTTPS evidence links", () => {
        expect(validateRegionalLotteryDefinition({
            ...definition,
            definitionSource: { ...definition.definitionSource, sourceUrl: "https://issuer.example/rules.pdf" }
        }).valid).toBe(true);
        const result = validateRegionalLotteryDefinition({
            ...definition,
            definitionSource: { ...definition.definitionSource, sourceUrl: "http://issuer.example/rules.pdf" }
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.some(issue => issue.code === "INVALID_REGIONAL_DEFINITION_SOURCE_URL")).toBe(true);
        }
    });

});
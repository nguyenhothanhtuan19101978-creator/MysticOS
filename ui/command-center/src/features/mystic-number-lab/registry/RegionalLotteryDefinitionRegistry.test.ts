import { describe, expect, it } from "vitest";
import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import {
    resolveRegionalLotteryDefinition,
    validateRegionalLotteryDefinitionRegistry
} from "./RegionalLotteryDefinitionRegistry";

const definition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "traditional-vietnam",
    issuerId: "issuer-a",
    issuanceId: "series-a",
    regionId: "north",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    effectiveTo: "2026-06-30",
    displayName: "Issuer A North Series A",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "single",
    definitionSource: {
        sourceId: "official",
        sourceRecordId: "regulation-a",
        sourceHash: "sha256:abc"
    },
    prizeTiers: [{ tierId: "special", displayName: "Special", digitLength: 5, resultCount: 1 }]
};

const lookup = {
    lotteryTypeId: "traditional-vietnam",
    issuerId: "issuer-a",
    issuanceId: "series-a",
    regionId: "north" as const,
    drawDate: "2026-03-15"
};

describe("regional lottery definition registry", () => {
    it("resolves the exact issuer, issuance, region and effective date", () => {
        const result = resolveRegionalLotteryDefinition([definition], lookup);
        expect(result.valid).toBe(true);
        if (result.valid) expect(result.value.version).toBe("1.0.0");
    });

    it("does not resolve a definition belonging to another issuer or issuance", () => {
        const result = resolveRegionalLotteryDefinition([definition], { ...lookup, issuerId: "issuer-b" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues[0].code).toBe("REGIONAL_LOTTERY_DEFINITION_NOT_FOUND");
    });

    it("does not resolve outside the inclusive effective date range", () => {
        const result = resolveRegionalLotteryDefinition([definition], { ...lookup, drawDate: "2026-07-01" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues[0].code).toBe("REGIONAL_LOTTERY_DEFINITION_NOT_FOUND");
    });

    it("rejects overlapping effective ranges for the same definition identity", () => {
        const nextVersion = { ...definition, version: "2.0.0", effectiveFrom: "2026-06-01", effectiveTo: undefined };
        const result = validateRegionalLotteryDefinitionRegistry([definition, nextVersion]);
        expect(result.valid).toBe(false);
        if (!result.valid) {
            expect(result.issues.some(issue => issue.code === "OVERLAPPING_REGIONAL_DEFINITION_EFFECTIVE_RANGES")).toBe(true);
        }
    });

    it("allows adjacent non-overlapping effective ranges", () => {
        const nextVersion = { ...definition, version: "2.0.0", effectiveFrom: "2026-07-01", effectiveTo: undefined };
        expect(validateRegionalLotteryDefinitionRegistry([definition, nextVersion]).valid).toBe(true);
    });

    it("rejects invalid lookup dates and invalid registry entries", () => {
        const invalidDate = resolveRegionalLotteryDefinition([definition], { ...lookup, drawDate: "2026-02-30" });
        expect(invalidDate.valid).toBe(false);
        if (!invalidDate.valid) expect(invalidDate.issues[0].code).toBe("INVALID_REGIONAL_DEFINITION_LOOKUP_DATE");
        expect(validateRegionalLotteryDefinitionRegistry([null]).valid).toBe(false);
    });
});

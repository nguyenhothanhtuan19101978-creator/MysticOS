import { describe, expect, it } from "vitest";
import { validateLotteryIssuerCatalogueEntry, validateLotteryStationCatalogueEntry } from "./validateLotteryIssuerStation";

const evidence = [{ sourceId: "regulator", sourceRecordId: "notice-2026", contentHash: "sha256:" + "a".repeat(64) }];

describe("lottery issuer and station catalogue validation", () => {
    it("accepts issuer and station entries with source evidence", () => {
        expect(validateLotteryIssuerCatalogueEntry({
            schemaVersion: 1, issuerId: "issuer-a", legalName: "Issuer A JSC", displayName: "Issuer A",
            regions: ["central"], effectiveFrom: "2026-01-01", evidence
        }).valid).toBe(true);
        expect(validateLotteryStationCatalogueEntry({
            schemaVersion: 1, stationId: "station-a", issuerId: "issuer-a", regionId: "central",
            legalName: "Station A", displayName: "Station A", timeZone: "Asia/Ho_Chi_Minh",
            effectiveFrom: "2026-01-01", evidence
        }).valid).toBe(true);
    });

    it("requires evidence and valid effective date ranges", () => {
        const result = validateLotteryIssuerCatalogueEntry({
            schemaVersion: 1, issuerId: "issuer-a", legalName: "Issuer A", displayName: "Issuer A",
            regions: ["north"], effectiveFrom: "2026-02-30", effectiveTo: "2026-01-01", evidence: []
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            const codes = result.issues.map(issue => issue.code);
            expect(codes).toContain("INVALID_LOTTERY_CATALOGUE_EFFECTIVE_FROM");
            expect(codes).toContain("LOTTERY_CATALOGUE_EVIDENCE_REQUIRED");
        }
    });

    it("rejects duplicate or unsupported issuer regions", () => {
        const result = validateLotteryIssuerCatalogueEntry({
            schemaVersion: 1, issuerId: "issuer-a", legalName: "Issuer A", displayName: "Issuer A",
            regions: ["north", "north", "east"], effectiveFrom: "2026-01-01", evidence
        });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(issue => issue.code)).toContain("INVALID_LOTTERY_ISSUER_REGIONS");
    });

    it("requires station identity, supported region and Vietnam timezone", () => {
        const result = validateLotteryStationCatalogueEntry({
            schemaVersion: 1, stationId: " ", issuerId: "issuer-a", regionId: "east",
            legalName: "Station A", displayName: "Station A", timeZone: "UTC",
            effectiveFrom: "2026-01-01", evidence
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            const codes = result.issues.map(issue => issue.code);
            expect(codes).toContain("INVALID_LOTTERY_STATION_IDENTITY");
            expect(codes).toContain("INVALID_LOTTERY_STATION_REGION");
            expect(codes).toContain("INVALID_LOTTERY_STATION_TIME_ZONE");
        }
    });
});

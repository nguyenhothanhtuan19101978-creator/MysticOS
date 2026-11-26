import { describe, expect, it } from "vitest";
import type { LotteryIssuerCatalogueEntry, LotteryStationCatalogueEntry } from "../contracts/LotteryIssuerStationContracts";
import { resolveLotteryIssuer, resolveLotteryStation, validateLotteryIssuerRegistry, validateLotteryStationRegistry } from "./LotteryIssuerStationRegistry";

const evidence = [{ sourceId: "regulator", sourceRecordId: "notice-2026", contentHash: "sha256:" + "a".repeat(64) }];
const issuer: LotteryIssuerCatalogueEntry = {
    schemaVersion: 1, issuerId: "issuer-a", legalName: "Issuer A JSC", displayName: "Issuer A",
    regions: ["central"], effectiveFrom: "2026-01-01", evidence
};
const station: LotteryStationCatalogueEntry = {
    schemaVersion: 1, stationId: "station-a", issuerId: "issuer-a", regionId: "central",
    legalName: "Station A", displayName: "Station A", timeZone: "Asia/Ho_Chi_Minh",
    effectiveFrom: "2026-01-01", evidence
};

describe("lottery issuer and station registries", () => {
    it("resolves issuer and station by exact identity and effective date", () => {
        expect(resolveLotteryIssuer([issuer], { issuerId: "issuer-a", regionId: "central", drawDate: "2026-11-26" }).valid).toBe(true);
        expect(resolveLotteryStation([station], { stationId: "station-a", issuerId: "issuer-a", regionId: "central", drawDate: "2026-11-26" }).valid).toBe(true);
    });

    it("rejects unknown issuers and stations", () => {
        expect(resolveLotteryIssuer([issuer], { issuerId: "issuer-b", drawDate: "2026-11-26" }).valid).toBe(false);
        expect(resolveLotteryStation([station], { stationId: "station-b", issuerId: "issuer-a", regionId: "central", drawDate: "2026-11-26" }).valid).toBe(false);
    });

    it("rejects overlapping issuer and station effective periods", () => {
        const issuerResult = validateLotteryIssuerRegistry([issuer, { ...issuer, displayName: "Issuer A revised" }]);
        expect(issuerResult.valid).toBe(false);
        const stationResult = validateLotteryStationRegistry([station, { ...station, displayName: "Station A revised" }]);
        expect(stationResult.valid).toBe(false);
    });

    it("rejects impossible lookup dates", () => {
        const issuerResult = resolveLotteryIssuer([issuer], { issuerId: "issuer-a", drawDate: "2026-02-30" });
        expect(issuerResult.valid).toBe(false);
        if (!issuerResult.valid) expect(issuerResult.issues[0].code).toBe("INVALID_LOTTERY_ISSUER_LOOKUP_DATE");

        const stationResult = resolveLotteryStation([station], {
            stationId: "station-a", issuerId: "issuer-a", regionId: "central", drawDate: "2026-02-30"
        });
        expect(stationResult.valid).toBe(false);
        if (!stationResult.valid) expect(stationResult.issues[0].code).toBe("INVALID_LOTTERY_STATION_LOOKUP_DATE");
    });

    it("allows one issuer to have separate non-overlapping region entries", () => {
        const north = { ...issuer, regions: ["north"] as const };
        const central = { ...issuer, regions: ["central"] as const };
        expect(validateLotteryIssuerRegistry([north, central]).valid).toBe(true);
    });

    it("allows adjacent non-overlapping catalogue periods", () => {
        expect(validateLotteryIssuerRegistry([
            { ...issuer, effectiveTo: "2026-12-31" },
            { ...issuer, effectiveFrom: "2027-01-01", effectiveTo: "2027-12-31" }
        ]).valid).toBe(true);
        expect(validateLotteryStationRegistry([
            { ...station, effectiveTo: "2026-12-31" },
            { ...station, effectiveFrom: "2027-01-01", effectiveTo: "2027-12-31" }
        ]).valid).toBe(true);
    });
});

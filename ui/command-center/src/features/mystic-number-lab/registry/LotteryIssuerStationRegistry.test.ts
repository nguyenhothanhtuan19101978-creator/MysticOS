import { describe, expect, it } from "vitest";
import type { LotteryIssuerCatalogueEntry, LotteryStationCatalogueEntry } from "../contracts/LotteryIssuerStationContracts";
import { resolveLotteryIssuer, resolveLotteryStation, validateLotteryIssuerRegistry, validateLotteryStationRegistry, validateLotteryIssuerStationEvidenceIntegrity, validateLotteryIssuerStationGovernedEvidenceIntegrity } from "./LotteryIssuerStationRegistry";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";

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


const sourceSnapshot: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "regulator",
    sourceRecordId: "notice-2026",
    sourceVersion: "1",
    publisherId: "regulator-example",
    authority: "regulator",
    title: "Official catalogue notice",
    sourceUrl: "https://regulator.example/notice.pdf",
    contentHash: "sha256:" + "a".repeat(64),
    retrievedAt: "2026-11-26T10:00:00+07:00",
    mediaType: "application/pdf",
    language: "vi"
};

describe("cross-registry evidence integrity", () => {
    it("accepts issuer and station references to exact official evidence snapshots", () => {
        const result = validateLotteryIssuerStationEvidenceIntegrity([issuer], [station], [sourceSnapshot]);
        expect(result.valid).toBe(true);
        if (result.valid) {
            expect(result.value.issuers).toHaveLength(1);
            expect(result.value.stations).toHaveLength(1);
        }
    });

    it("rejects evidence references with no matching source snapshot", () => {
        const result = validateLotteryIssuerStationEvidenceIntegrity([issuer], [station], []);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(issue => issue.code === "LOTTERY_CATALOGUE_EVIDENCE_SNAPSHOT_NOT_FOUND")).toBe(true);
    });

    it("rejects evidence references whose hash differs from the immutable snapshot", () => {
        const result = validateLotteryIssuerStationEvidenceIntegrity(
            [{ ...issuer, evidence: [{ ...evidence[0], contentHash: "sha256:" + "c".repeat(64) }] }],
            [station],
            [sourceSnapshot]
        );
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(issue => issue.code === "LOTTERY_CATALOGUE_EVIDENCE_HASH_MISMATCH")).toBe(true);
    });

    it("rejects secondary sources as catalogue evidence", () => {
        const secondarySnapshot = { ...sourceSnapshot, authority: "secondary" as const };
        const result = validateLotteryIssuerStationEvidenceIntegrity([issuer], [station], [secondarySnapshot]);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(issue => issue.code === "LOTTERY_CATALOGUE_SECONDARY_EVIDENCE_NOT_ALLOWED")).toBe(true);
    });
});


describe("governed issuer and station catalogue evidence", () => {
    const approvedSource: LotterySourceRegistryEntry = {
        schemaVersion: 1,
        sourceId: "regulator",
        publisherId: "regulator-example",
        authority: "regulator",
        sourceFamily: "primary_official",
        canonicalUrl: "https://regulator.example/catalogue",
        upstreamSourceIds: [],
        independenceGroupId: "regulator-origin",
        supportedRegions: ["central"],
        supportedStationIds: ["station-a"],
        accessPolicy: "public",
        reviewStatus: "approved",
        effectiveFrom: "2026-01-01",
        reviewEvidence: [{ sourceId: "regulator", sourceRecordId: "notice-2026", contentHash: sourceSnapshot.contentHash }]
    };

    it("requires approved source registry authority and exact region/station scope", () => {
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [station], [sourceSnapshot], [approvedSource]
        );
        expect(result.valid).toBe(true);
    });

    it("rejects pending sources even when their evidence snapshot exists and is official", () => {
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [station], [sourceSnapshot], [{ ...approvedSource, reviewStatus: "pending_review", reviewEvidence: [] }]
        );
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(issue => issue.code === "LOTTERY_CATALOGUE_SOURCE_NOT_APPROVED_FOR_SCOPE")).toBe(true);
    });

    it("rejects a source that is approved but not registered for the station scope", () => {
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [station], [sourceSnapshot], [{ ...approvedSource, supportedStationIds: [] }]
        );
        expect(result.valid).toBe(false);
    });

    it("rejects an issuer source outside the issuer's declared region", () => {
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [station], [sourceSnapshot], [{ ...approvedSource, supportedRegions: ["south"] }]
        );
        expect(result.valid).toBe(false);
    });

    it("requires the approved source version to cover the catalogue's full effective range", () => {
        const longLivedStation = { ...station, effectiveTo: "2027-12-31" };
        const shortLivedSource = { ...approvedSource, effectiveTo: "2026-12-31" };
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [longLivedStation], [sourceSnapshot], [shortLivedSource]
        );
        expect(result.valid).toBe(false);
    });

    it("rejects an open-ended catalogue backed by a source with a finite approval period", () => {
        const shortLivedSource = { ...approvedSource, effectiveTo: "2026-12-31" };
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [station], [sourceSnapshot], [shortLivedSource]
        );
        expect(result.valid).toBe(false);
    });

    it("rejects secondary sources even if their registry status is approved", () => {
        const secondaryEvidence = { ...sourceSnapshot, authority: "secondary" as const };
        const secondarySource: LotterySourceRegistryEntry = {
            ...approvedSource,
            authority: "secondary",
            sourceFamily: "secondary",
            reviewEvidence: [{ sourceId: "regulator", sourceRecordId: "notice-2026", contentHash: sourceSnapshot.contentHash }]
        };
        const result = validateLotteryIssuerStationGovernedEvidenceIntegrity(
            [issuer], [station], [secondaryEvidence], [secondarySource]
        );
        expect(result.valid).toBe(false);
    });
});

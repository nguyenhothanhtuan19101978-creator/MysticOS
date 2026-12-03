import { describe, expect, it } from "vitest";
import type { LotterySourceRegistryEntry } from "../contracts/LotterySourceRegistryContracts";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import {
    countApprovedIndependentLotterySources,
    resolveApprovedLotterySource
} from "./LotterySourceRegistry";
import { validateLotterySourceRegistry } from "../validation/validateLotterySourceRegistry";

const hash = "sha256:" + "a".repeat(64);
const evidence: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "regulator",
    sourceRecordId: "review-notice-01",
    sourceVersion: "1",
    publisherId: "regulator-publisher",
    authority: "regulator",
    title: "Source review notice",
    sourceUrl: "https://regulator.example/notice.pdf",
    contentHash: hash,
    retrievedAt: "2026-12-01T10:00:00+07:00",
    mediaType: "application/pdf",
    language: "vi"
};
const official: LotterySourceRegistryEntry = {
    schemaVersion: 1,
    sourceId: "official-source",
    publisherId: "official-publisher",
    authority: "official_issuer",
    sourceFamily: "primary_official",
    canonicalUrl: "https://official.example/results",
    upstreamSourceIds: [],
    independenceGroupId: "official-origin",
    supportedRegions: ["south"],
    supportedStationIds: ["station-a"],
    accessPolicy: "public",
    reviewStatus: "approved",
    effectiveFrom: "2026-01-01",
    reviewEvidence: [{ sourceId: evidence.sourceId, sourceRecordId: evidence.sourceRecordId, contentHash: evidence.contentHash }]
};
const mirror: LotterySourceRegistryEntry = {
    ...official,
    sourceId: "mirror-source",
    publisherId: "mirror-publisher",
    authority: "secondary",
    sourceFamily: "mirror",
    canonicalUrl: "https://mirror.example/results",
    upstreamSourceIds: ["official-source"],
    independenceGroupId: "official-origin",
    reviewStatus: "pending_review",
    reviewEvidence: []
};

describe("lottery source registry", () => {
    it("accepts a reviewed official source with exact immutable evidence", () => {
        const result = validateLotterySourceRegistry([official], [evidence]);
        expect(result.valid).toBe(true);
    });

    it("rejects overlapping versions of the same source identity", () => {
        const result = validateLotterySourceRegistry([official, official], [evidence]);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(item => item.code === "OVERLAPPING_LOTTERY_SOURCE_EFFECTIVE_RANGES")).toBe(true);
    });

    it("preserves non-overlapping source versions when publisher and access policy change", () => {
        const earlier = { ...official, effectiveFrom: "2025-01-01", effectiveTo: "2025-12-31" };
        const later = {
            ...official, publisherId: "new-official-publisher", accessPolicy: "licensed" as const,
            effectiveFrom: "2026-01-01"
        };
        const result = validateLotterySourceRegistry([earlier, later], [evidence]);
        expect(result.valid).toBe(true);
        expect(resolveApprovedLotterySource([earlier, later], {
            sourceId: "official-source", asOfDate: "2025-06-01", regionId: "south", stationId: "station-a"
        }, [evidence]).valid).toBe(true);
    });

    it("rejects self references and missing upstream identities", () => {
        const self = { ...mirror, upstreamSourceIds: ["mirror-source"] };
        const missing = { ...mirror, upstreamSourceIds: ["unknown-source"] };
        for (const entry of [self, missing]) {
            const result = validateLotterySourceRegistry([entry], [evidence]);
            expect(result.valid).toBe(false);
        }
    });

    it("rejects cyclic source lineage", () => {
        const a = { ...mirror, sourceId: "source-a", upstreamSourceIds: ["source-b"] };
        const b = { ...mirror, sourceId: "source-b", upstreamSourceIds: ["source-a"] };
        const result = validateLotterySourceRegistry([a, b], [evidence]);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(item => item.code === "LOTTERY_SOURCE_LINEAGE_CYCLE")).toBe(true);
    });

    it("requires mirrors and syndicated sources to share upstream independence groups", () => {
        const result = validateLotterySourceRegistry([official, { ...mirror, independenceGroupId: "mirror-origin" }], [evidence]);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(item => item.code === "LOTTERY_SOURCE_INDEPENDENCE_GROUP_MISMATCH")).toBe(true);
    });

    it("does not allow secondary sources to establish official catalogue authority", () => {
        const result = validateLotterySourceRegistry([{ ...official, authority: "secondary" }], [evidence]);
        expect(result.valid).toBe(false);
    });

    it("requires immutable review evidence before approval", () => {
        const noEvidence = validateLotterySourceRegistry([{ ...official, reviewEvidence: [] }], [evidence]);
        const staleEvidence = validateLotterySourceRegistry([{ ...official, reviewEvidence: [{ ...official.reviewEvidence[0], contentHash: "sha256:" + "b".repeat(64) }] }], [evidence]);
        expect(noEvidence.valid).toBe(false);
        expect(staleEvidence.valid).toBe(false);
        if (!staleEvidence.valid) expect(staleEvidence.issues.some(item => item.code === "LOTTERY_SOURCE_REVIEW_EVIDENCE_NOT_FOUND")).toBe(true);
    });

    it("resolves only approved sources effective for the requested region, station and date", () => {
        const result = resolveApprovedLotterySource([official, mirror], {
            sourceId: "official-source", asOfDate: "2026-12-01", regionId: "south", stationId: "station-a"
        }, [evidence]);
        expect(result.valid).toBe(true);
        expect(resolveApprovedLotterySource([mirror], {
            sourceId: "mirror-source", asOfDate: "2026-12-01", regionId: "south", stationId: "station-a"
        }, [evidence]).valid).toBe(false);
        expect(resolveApprovedLotterySource([official], {
            sourceId: "official-source", asOfDate: "2026-12-01", regionId: "north"
        }, [evidence]).valid).toBe(false);
    });

    it("counts a mirror as the same independent origin, not a second source", () => {
        const result = countApprovedIndependentLotterySources([official, { ...mirror, reviewStatus: "approved", reviewEvidence: official.reviewEvidence }], {
            asOfDate: "2026-12-01", regionId: "south"
        }, [evidence]);
        expect(result.valid).toBe(true);
        if (result.valid) expect(result.value).toBe(1);
    });

    it("rejects malformed URLs, access policies and effective dates", () => {
        const result = validateLotterySourceRegistry([{
            ...official, canonicalUrl: "http://user:pass@example.com", accessPolicy: "unknown-policy",
            effectiveFrom: "2026-02-30"
        }], [evidence]);
        expect(result.valid).toBe(false);
    });

    it("rejects non-array registry input", () => {
        expect(validateLotterySourceRegistry(null).valid).toBe(false);
    });
});

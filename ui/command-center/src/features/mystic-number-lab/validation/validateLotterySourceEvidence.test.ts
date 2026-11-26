import { describe, expect, it } from "vitest";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import { validateLotterySourceEvidence } from "./validateLotterySourceEvidence";

const evidence: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "official-issuer",
    sourceRecordId: "decision-2026-snapshot-01",
    sourceVersion: "1.0.0",
    publisherId: "issuer-example",
    authority: "official_issuer",
    title: "Official prize plan",
    sourceUrl: "https://issuer.example/decision.pdf",
    contentHash: "sha256:" + "a".repeat(64),
    retrievedAt: "2026-11-26T10:00:00+07:00",
    publishedAt: "2026-11-20T09:00:00+07:00",
    effectiveFrom: "2026-11-20",
    effectiveTo: "2027-11-19",
    mediaType: "application/pdf",
    language: "vi-VN"
};

describe("lottery source evidence validation", () => {
    it("accepts a complete official source snapshot", () => {
        expect(validateLotterySourceEvidence(evidence).valid).toBe(true);
    });

    it("requires HTTPS and a SHA-256 hash of the exact captured bytes", () => {
        const result = validateLotterySourceEvidence({
            ...evidence,
            sourceUrl: "http://issuer.example/decision.pdf",
            contentHash: "sha256:abc"
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            const codes = result.issues.map(issue => issue.code);
            expect(codes).toContain("INVALID_LOTTERY_SOURCE_URL");
            expect(codes).toContain("INVALID_LOTTERY_SOURCE_CONTENT_HASH");
        }
    });

    it("requires offset-aware retrieval timestamps", () => {
        const result = validateLotterySourceEvidence({ ...evidence, retrievedAt: "2026-11-26T10:00:00" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.map(issue => issue.code)).toContain("INVALID_LOTTERY_SOURCE_RETRIEVED_AT");
    });

    it("rejects impossible calendar dates and out-of-range clock offsets", () => {
        const impossibleDate = validateLotterySourceEvidence({ ...evidence, retrievedAt: "2026-02-30T10:00:00+07:00" });
        expect(impossibleDate.valid).toBe(false);
        if (!impossibleDate.valid) expect(impossibleDate.issues.map(issue => issue.code)).toContain("INVALID_LOTTERY_SOURCE_RETRIEVED_AT");

        const impossibleOffset = validateLotterySourceEvidence({ ...evidence, retrievedAt: "2026-11-26T10:00:00+14:30" });
        expect(impossibleOffset.valid).toBe(false);
        if (!impossibleOffset.valid) expect(impossibleOffset.issues.map(issue => issue.code)).toContain("INVALID_LOTTERY_SOURCE_RETRIEVED_AT");
    });

    it("rejects impossible and reversed effective dates", () => {
        const impossible = validateLotterySourceEvidence({ ...evidence, effectiveFrom: "2026-02-30" });
        expect(impossible.valid).toBe(false);
        if (!impossible.valid) expect(impossible.issues.map(issue => issue.code)).toContain("INVALID_LOTTERY_SOURCE_EFFECTIVE_FROM");

        const reversed = validateLotterySourceEvidence({
            ...evidence,
            effectiveFrom: "2027-01-01",
            effectiveTo: "2026-12-31"
        });
        expect(reversed.valid).toBe(false);
        if (!reversed.valid) expect(reversed.issues.map(issue => issue.code)).toContain("LOTTERY_SOURCE_EFFECTIVE_RANGE_INVALID");
    });

    it("rejects unknown authority classifications and malformed metadata", () => {
        const result = validateLotterySourceEvidence({
            ...evidence,
            authority: "unverified",
            mediaType: "pdf",
            language: "Vietnamese"
        });
        expect(result.valid).toBe(false);
        if (!result.valid) {
            const codes = result.issues.map(issue => issue.code);
            expect(codes).toContain("INVALID_LOTTERY_SOURCE_AUTHORITY");
            expect(codes).toContain("INVALID_LOTTERY_SOURCE_MEDIA_TYPE");
            expect(codes).toContain("INVALID_LOTTERY_SOURCE_LANGUAGE");
        }
    });
});

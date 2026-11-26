import { describe, expect, it } from "vitest";
import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import {
    resolveLotterySourceEvidence,
    validateLotterySourceEvidenceRegistry
} from "./LotterySourceEvidenceRegistry";

const record: LotterySourceEvidenceRecord = {
    schemaVersion: 1,
    sourceId: "official-issuer",
    sourceRecordId: "decision-2026-snapshot-01",
    sourceVersion: "1.0.0",
    publisherId: "issuer-example",
    authority: "official_issuer",
    title: "Official prize plan",
    sourceUrl: "https://issuer.example/decision.pdf",
    contentHash: "sha256:" + "b".repeat(64),
    retrievedAt: "2026-11-26T10:00:00+07:00",
    effectiveFrom: "2026-01-01",
    mediaType: "application/pdf",
    language: "vi"
};

describe("lottery source evidence registry", () => {
    it("resolves an exact immutable source snapshot", () => {
        const result = resolveLotterySourceEvidence([record], {
            sourceId: record.sourceId,
            sourceRecordId: record.sourceRecordId,
            contentHash: record.contentHash
        });
        expect(result.valid).toBe(true);
        if (result.valid) expect(result.value.title).toBe(record.title);
    });

    it("does not resolve a stale or mismatched content hash", () => {
        const result = resolveLotterySourceEvidence([record], {
            sourceId: record.sourceId,
            sourceRecordId: record.sourceRecordId,
            contentHash: "sha256:" + "c".repeat(64)
        });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues[0].code).toBe("LOTTERY_SOURCE_EVIDENCE_NOT_FOUND");
    });

    it("rejects duplicate immutable snapshot identities", () => {
        const result = validateLotterySourceEvidenceRegistry([record, { ...record, contentHash: "sha256:" + "c".repeat(64) }]);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues[0].code).toBe("DUPLICATE_LOTTERY_SOURCE_EVIDENCE_IDENTITY");
    });

    it("rejects malformed registry entries and non-array input", () => {
        expect(validateLotterySourceEvidenceRegistry(null).valid).toBe(false);
        const result = validateLotterySourceEvidenceRegistry([null]);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues[0].path).toBe("records[0].$");
    });
});

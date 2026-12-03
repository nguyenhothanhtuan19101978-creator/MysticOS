import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
    NorthernXsmbParseError,
    parseNorthernXsmbHtml
} from "./NorthernXsmbHtmlParser";

const fixture = readFileSync(
    resolve(process.cwd(), "src/features/mystic-number-lab/ingestion/xosomb/fixtures/northern-xsmb-page-synthetic.html"),
    "utf8"
);
const snapshot = {
    sourceRecordId: "xosomb-synthetic-snapshot-20261202",
    contentHash: "sha256:" + "b".repeat(64),
    retrievedAt: "2026-12-03T04:00:00+07:00"
};

describe("Northern XSMB HTML candidate parser", () => {
    it("parses all eight prize tiers and exactly 27 result strings", () => {
        const parsed = parseNorthernXsmbHtml(fixture, snapshot);
        expect(parsed.drawDate).toBe("2026-12-02");
        expect(parsed.prizes.map(tier => tier.values.length)).toEqual([1, 1, 2, 6, 4, 6, 3, 4]);
        expect(parsed.prizes.reduce((sum, tier) => sum + tier.values.length, 0)).toBe(27);
        expect(parsed.prizes[0].values).toEqual(["08371"]);
        expect(parsed.prizes[7].values).toEqual(["08", "41", "76", "93"]);
    });

    it("preserves leading zeroes and separates the special ticket symbol", () => {
        const parsed = parseNorthernXsmbHtml(fixture, snapshot);
        expect(parsed.prizes[3].values[1]).toBe("01635");
        expect(parsed.prizes[4].values[1]).toBe("0475");
        expect(parsed.prizes[6].values[0]).toBe("074");
        expect(parsed.specialTicketSymbol).toBe("7");
        expect(parsed.prizes[0].values[0]).toHaveLength(5);
    });

    it("does not consume adjacent statistics tables", () => {
        const parsed = parseNorthernXsmbHtml(fixture, snapshot);
        expect(parsed.prizes.flatMap(tier => tier.values)).not.toContain("12345");
    });

    it("binds the supplied snapshot provenance and keeps output pending/unverified", () => {
        const parsed = parseNorthernXsmbHtml(fixture, snapshot);
        expect(parsed.source).toEqual({
            sourceId: "xosomb-candidate",
            sourceRecordId: snapshot.sourceRecordId,
            contentHash: snapshot.contentHash,
            retrievedAt: snapshot.retrievedAt,
            publisherVerification: "unverified",
            reviewStatus: "pending_review"
        });
        expect(parsed.status).toBe("pending");
        expect(parsed).not.toHaveProperty("issuerId");
        expect(parsed).not.toHaveProperty("stationId");
        expect(parsed).not.toHaveProperty("issuanceId");
    });

    it("rejects a missing prize tier", () => {
        const incomplete = fixture.replace(/<tr><td>G7<\/td>[\s\S]*?<\/tr>/, "");
        expect(() => parseNorthernXsmbHtml(incomplete, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_PRIZE_TIER_MISSING" })
        );
    });

    it("rejects incorrect prize cardinality", () => {
        const malformed = fixture.replace("<span>97014</span>", "");
        expect(() => parseNorthernXsmbHtml(malformed, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_PRIZE_CARDINALITY_MISMATCH" })
        );
    });

    it("rejects invalid digit lengths", () => {
        const malformed = fixture.replace("<span>074</span>", "<span>74</span>");
        expect(() => parseNorthernXsmbHtml(malformed, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_PRIZE_VALUE_INVALID" })
        );
    });

    it("rejects duplicate prize tiers", () => {
        const duplicate = fixture.replace("</tbody>", "<tr><td>G7</td><td>12 34 56 78</td></tr></tbody>");
        expect(() => parseNorthernXsmbHtml(duplicate, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_DUPLICATE_PRIZE_TIER" })
        );
    });

    it("rejects invalid dates and missing XSMB date headings", () => {
        const invalidDate = fixture.replace("02-12-2026", "31-02-2026");
        expect(() => parseNorthernXsmbHtml(invalidDate, snapshot)).toThrowError(
            expect.objectContaining({ code: "INVALID_HTML" })
        );
        const noDate = fixture.replace("XSMB - Kết quả xổ số miền Bắc 02-12-2026", "Kết quả thống kê 02-12-2026");
        expect(() => parseNorthernXsmbHtml(noDate, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_DRAW_DATE_NOT_FOUND" })
        );
    });

    it("rejects incomplete snapshot provenance", () => {
        expect(() => parseNorthernXsmbHtml(fixture, { ...snapshot, contentHash: "sha256:invalid" })).toThrowError(
            expect.objectContaining({ code: "INVALID_SOURCE_SNAPSHOT" })
        );
        expect(() => parseNorthernXsmbHtml(fixture, { ...snapshot, retrievedAt: "2026-12-03T04:00:00" })).toThrowError(
            expect.objectContaining({ code: "INVALID_SOURCE_SNAPSHOT" })
        );
    });

    it("rejects empty HTML", () => {
        expect(() => parseNorthernXsmbHtml("  ", snapshot)).toThrowError(
            expect.objectContaining({ code: "INVALID_HTML" })
        );
    });

    it("exposes typed parser errors", () => {
        try {
            parseNorthernXsmbHtml("", snapshot);
        } catch (error) {
            expect(error).toBeInstanceOf(NorthernXsmbParseError);
            return;
        }
        throw new Error("Expected parser to reject empty HTML.");
    });
});

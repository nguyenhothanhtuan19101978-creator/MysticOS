import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
    AZ24_XSMB_SOURCE_ID,
    AZ24_XSMB_SOURCE_URL,
    parseAz24XsmbHtml
} from "./Az24XsmbParser";

const fixture = readFileSync(
    resolve(process.cwd(), "src/features/mystic-number-lab/ingestion/az24/fixtures/xsmb-page-sample.html"),
    "utf8"
);
const snapshot = {
    sourceRecordId: "az24-xsmb-snapshot-20261202",
    contentHash: "sha256:" + "a".repeat(64),
    retrievedAt: "2026-12-03T04:00:00+07:00"
};

describe("AZ24 XSMB HTML parser", () => {
    it("parses the dated result table without consuming adjacent statistics", () => {
        const parsed = parseAz24XsmbHtml(fixture, snapshot);
        expect(parsed.drawDate).toBe("2026-12-02");
        expect(parsed.prizes).toHaveLength(8);
        expect(parsed.prizes.map(tier => tier.values.length)).toEqual([1, 1, 2, 6, 4, 6, 3, 4]);
        expect(parsed.prizes[0].values).toEqual(["87304"]);
        expect(parsed.prizes[3].values).toEqual(["44068", "82657", "31355", "98301", "03759", "42514"]);
        expect(parsed.prizes[6].values).toEqual(["374", "019", "388"]);
        expect(parsed.prizes[7].values).toEqual(["93", "77", "38", "57"]);
    });

    it("binds immutable snapshot metadata and marks AZ24 as secondary pending review", () => {
        const parsed = parseAz24XsmbHtml(fixture, snapshot);
        expect(parsed.source).toEqual({
            sourceId: AZ24_XSMB_SOURCE_ID,
            authority: "secondary",
            sourceUrl: AZ24_XSMB_SOURCE_URL,
            sourceRecordId: snapshot.sourceRecordId,
            contentHash: snapshot.contentHash,
            retrievedAt: snapshot.retrievedAt
        });
        expect(parsed.reviewStatus).toBe("pending_review");
        expect(parsed).not.toHaveProperty("issuerId");
        expect(parsed).not.toHaveProperty("stationId");
        expect(parsed).not.toHaveProperty("issuanceId");
    });

    it("rejects an incomplete prize table instead of returning a partial draw", () => {
        const incomplete = fixture.replace(/<tr><td>G7<\/td>[\s\S]*?<\/tr>/, "");
        expect(() => parseAz24XsmbHtml(incomplete, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_PRIZE_TIER_MISSING" })
        );
    });

    it("splits whitespace-delimited values when the source omits per-value elements", () => {
        const compact = fixture.replace(
            "<td><span>64570</span><span>43007</span></td>",
            "<td>64570 43007</td>"
        );
        expect(parseAz24XsmbHtml(compact, snapshot).prizes[2].values).toEqual(["64570", "43007"]);
    });

    it("rejects malformed prize cardinality", () => {
        const malformed = fixture.replace("<span>43007</span>", "");
        expect(() => parseAz24XsmbHtml(malformed, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_PRIZE_CARDINALITY_MISMATCH" })
        );
    });

    it("rejects malformed digit lengths while preserving valid leading zeroes", () => {
        const malformed = fixture.replace("<span>019</span>", "<span>19</span>");
        expect(() => parseAz24XsmbHtml(malformed, snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_PRIZE_VALUE_INVALID" })
        );
        expect(parseAz24XsmbHtml(fixture, snapshot).prizes[6].values[1]).toBe("019");
    });

    it("rejects snapshots without a trustworthy byte hash or timezone-aware timestamp", () => {
        expect(() => parseAz24XsmbHtml(fixture, { ...snapshot, contentHash: "sha256:invalid" })).toThrowError(
            expect.objectContaining({ code: "INVALID_SOURCE_SNAPSHOT" })
        );
        expect(() => parseAz24XsmbHtml(fixture, { ...snapshot, retrievedAt: "2026-12-03T04:00:00" })).toThrowError(
            expect.objectContaining({ code: "INVALID_SOURCE_SNAPSHOT" })
        );
    });

    it("rejects a page without an XSMB result heading", () => {
        expect(() => parseAz24XsmbHtml(fixture.replace("XSMB - Xổ số miền Bắc hôm qua 02-12-2026", "Kết quả thống kê 02-12-2026"), snapshot)).toThrowError(
            expect.objectContaining({ code: "XSMB_DRAW_DATE_NOT_FOUND" })
        );
    });
});

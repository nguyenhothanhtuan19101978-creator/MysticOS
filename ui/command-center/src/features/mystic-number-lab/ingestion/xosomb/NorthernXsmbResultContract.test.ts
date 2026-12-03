import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { NorthernXsmbResultCandidate } from "../../contracts/NorthernXsmbResultContracts";
import { NORTHERN_XSMB_PRIZE_LAYOUT_V1 } from "../../contracts/NorthernXsmbResultContracts";

const fixture = JSON.parse(readFileSync(
    resolve(process.cwd(), "src/features/mystic-number-lab/ingestion/xosomb/fixtures/northern-xsmb-synthetic-result.json"),
    "utf8"
)) as NorthernXsmbResultCandidate;

describe("Northern XSMB candidate result contract", () => {
    it("represents all eight tiers and exactly 27 numeric results", () => {
        expect(fixture.prizes.map(tier => tier.tierId)).toEqual(
            NORTHERN_XSMB_PRIZE_LAYOUT_V1.map(tier => tier.tierId)
        );
        expect(fixture.prizes.map(tier => tier.values.length)).toEqual([1, 1, 2, 6, 4, 6, 3, 4]);
        expect(fixture.prizes.reduce((total, tier) => total + tier.values.length, 0)).toBe(27);
    });

    it("preserves digit strings and leading zeroes", () => {
        expect(fixture.prizes[0].values[0]).toBe("08371");
        expect(fixture.prizes[4].values[1]).toBe("0475");
        expect(fixture.prizes[6].values[0]).toBe("074");
        expect(fixture.prizes[7].values[0]).toBe("08");
        expect(fixture.prizes.every(tier => tier.values.every(value => typeof value === "string"))).toBe(true);
    });

    it("keeps the special ticket symbol separate from the five-digit result", () => {
        expect(fixture.specialTicketSymbol).toBe("7");
        expect(fixture.prizes[0].values[0]).toHaveLength(5);
    });

    it("keeps candidate provenance unverified and the result pending", () => {
        expect(fixture.source.sourceId).toBe("xosomb-candidate");
        expect(fixture.source.publisherVerification).toBe("unverified");
        expect(fixture.source.reviewStatus).toBe("pending_review");
        expect(fixture.status).toBe("pending");
    });

    it("matches the published Northern prize cardinality and digit lengths", () => {
        for (const definition of NORTHERN_XSMB_PRIZE_LAYOUT_V1) {
            const tier = fixture.prizes.find(item => item.tierId === definition.tierId);
            expect(tier).toBeDefined();
            expect(tier?.values).toHaveLength(definition.resultCount);
            expect(tier?.values.every(value => /^\\d+$/.test(value) && value.length === definition.digitLength)).toBe(true);
        }
    });
});

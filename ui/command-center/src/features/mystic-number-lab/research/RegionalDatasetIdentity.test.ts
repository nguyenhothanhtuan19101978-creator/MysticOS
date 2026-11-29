import { describe, expect, it } from "vitest";
import { buildRegionalDatasetIdentity } from "./DatasetIdentity";
import type {
    RegionalLotteryDefinition,
    RegionalLotteryDraw
} from "../contracts/RegionalLotteryContracts";

const definition: RegionalLotteryDefinition = {
    schemaVersion: 1,
    lotteryTypeId: "regional-test",
    issuerId: "issuer-a",
    issuanceId: "series-a",
    regionId: "south",
    version: "1.0.0",
    effectiveFrom: "2026-01-01",
    displayName: "Regional Test",
    timeZone: "Asia/Ho_Chi_Minh",
    stationPolicy: "multiple",
    definitionSource: {
        sourceId: "official-definition",
        sourceRecordId: "definition-1",
        sourceHash: "sha256:definition"
    },
    prizeTiers: [
        { tierId: "special", displayName: "Special", digitLength: 2, resultCount: 1 },
        { tierId: "first", displayName: "First", digitLength: 2, resultCount: 1 }
    ]
};

function draw(
    drawId: string,
    drawDate: string,
    specialValue = "07",
    firstValue = "21"
): RegionalLotteryDraw {
    return {
        schemaVersion: 1,
        drawId,
        lotteryTypeId: "regional-test",
        issuerId: "issuer-a",
        issuanceId: "series-a",
        regionId: "south",
        definitionVersion: "1.0.0",
        drawDate,
        stationId: "station-a",
        results: [
            { resultId: `${drawId}-special`, tierId: "special", ordinal: 1, value: specialValue },
            { resultId: `${drawId}-first`, tierId: "first", ordinal: 1, value: firstValue }
        ],
        source: {
            sourceId: "official",
            sourceRecordId: drawId,
            sourceHash: `sha256:${drawId}`
        },
        importedAt: `${drawDate}T12:00:00+07:00`,
        status: "validated"
    };
}

const digest = async (bytes: Uint8Array): Promise<string> => {
    let hash = 2166136261;
    for (const byte of bytes) hash = Math.imul(hash ^ byte, 16777619);
    return (hash >>> 0).toString(16).padStart(8, "0");
};

const input = (draws: readonly RegionalLotteryDraw[], tierIds = ["special", "first"]) => ({
    datasetVersion: "regional-v1",
    definition,
    stationId: "station-a",
    tierIds,
    draws
});

describe("buildRegionalDatasetIdentity", () => {
    it("builds an identity with explicit regional scope and result counts", async () => {
        const identity = await buildRegionalDatasetIdentity(input([draw("d1", "2026-01-01")]), digest);
        expect(identity).toMatchObject({
            datasetVersion: "regional-v1",
            lotteryTypeId: "regional-test",
            issuerId: "issuer-a",
            issuanceId: "series-a",
            regionId: "south",
            definitionVersion: "1.0.0",
            stationId: "station-a",
            tierIds: ["first", "special"],
            drawCount: 1,
            resultCount: 2
        });
        expect(identity.contentHash).toMatch(/^sha256:[a-f0-9]+$/);
    });

    it("produces the same hash regardless of supplied draw order", async () => {
        const first = await buildRegionalDatasetIdentity(input([
            draw("d2", "2026-01-02"), draw("d1", "2026-01-01")
        ]), digest);
        const second = await buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01"), draw("d2", "2026-01-02")
        ]), digest);
        expect(first.contentHash).toBe(second.contentHash);
    });

    it("treats selected tier IDs as a set for identity purposes", async () => {
        const first = await buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01")
        ], ["special", "first"]), digest);
        const second = await buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01")
        ], ["first", "special"]), digest);
        expect(first.tierIds).toEqual(["first", "special"]);
        expect(first.contentHash).toBe(second.contentHash);
    });

    it("changes identity when the selected tier scope changes", async () => {
        const all = await buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01")
        ], ["special", "first"]), digest);
        const one = await buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01")
        ], ["special"]), digest);
        expect(all.contentHash).not.toBe(one.contentHash);
    });

    it("preserves leading zeroes in the exact hashed digit string", async () => {
        let captured = "";
        const captureDigest = async (bytes: Uint8Array) => {
            captured = new TextDecoder().decode(bytes);
            return "0";
        };
        await buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01", "07")
        ]), captureDigest);
        expect(captured).toContain('"value":"07"');
    });

    it("changes identity when draw source provenance changes", async () => {
        const original = draw("d1", "2026-01-01");
        const changed = {
            ...original,
            source: { ...original.source, sourceHash: "sha256:changed" }
        };
        const first = await buildRegionalDatasetIdentity(input([original]), digest);
        const second = await buildRegionalDatasetIdentity(input([changed]), digest);
        expect(first.contentHash).not.toBe(second.contentHash);
    });

    it("rejects pending and rejected records rather than silently filtering them", async () => {
        const pending = { ...draw("d1", "2026-01-01"), status: "pending" as const };
        const rejected = { ...draw("d1", "2026-01-01"), status: "rejected" as const };
        await expect(buildRegionalDatasetIdentity(input([pending]), digest)).rejects.toThrow(/validated/i);
        await expect(buildRegionalDatasetIdentity(input([rejected]), digest)).rejects.toThrow(/validated/i);
    });

    it("rejects draws from another station", async () => {
        const foreign = { ...draw("d1", "2026-01-01"), stationId: "station-b" };
        await expect(buildRegionalDatasetIdentity(input([foreign]), digest)).rejects.toThrow(/station|scope/i);
    });

    it("rejects duplicate and unknown tier IDs", async () => {
        await expect(buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01")
        ], ["special", "special"]), digest)).rejects.toThrow(/duplicate/i);
        await expect(buildRegionalDatasetIdentity(input([
            draw("d1", "2026-01-01")
        ], ["unknown"]), digest)).rejects.toThrow(/unknown|tier/i);
    });

    it("does not mutate supplied draws or selected tier IDs", async () => {
        const draws = [draw("d2", "2026-01-02"), draw("d1", "2026-01-01")];
        const tierIds = ["special", "first"];
        const originalIds = draws.map(item => item.drawId);
        const originalTiers = [...tierIds];
        await buildRegionalDatasetIdentity(input(draws, tierIds), digest);
        expect(draws.map(item => item.drawId)).toEqual(originalIds);
        expect(tierIds).toEqual(originalTiers);
    });
});

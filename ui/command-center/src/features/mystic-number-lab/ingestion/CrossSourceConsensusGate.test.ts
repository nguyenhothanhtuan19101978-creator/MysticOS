import { describe, expect, it } from "vitest";
import {
    CrossSourceConsensusGate,
    type ConsensusPolicy,
    type RawDrawSnapshot
} from "./CrossSourceConsensusGate";

const policy: ConsensusPolicy = {
    minIndependentOrigins: 2,
    requiredTierIds: ["special", "first"],
    strictOrderWithinTier: true
};

function snapshot(
    sourceId: string,
    upstreamOriginId: string,
    tierTwoDigitResults: Readonly<Record<string, readonly string[]>>,
    snapshotId = sourceId
): RawDrawSnapshot {
    return {
        snapshotId,
        drawId: "draw-2026-11-29",
        stationId: "station-a",
        drawDate: "2026-11-29",
        source: { sourceId, upstreamOriginId, trustTier: "primary" },
        fetchedAt: "2026-11-29T04:00:00.000Z",
        rawChecksum: "sha256:" + "a".repeat(64),
        tierTwoDigitResults
    };
}

describe("CrossSourceConsensusGate", () => {
    it("does not count two source IDs from the same upstream origin as independent", async () => {
        const gate = new CrossSourceConsensusGate();
        const result = await gate.evaluate([
            snapshot("source-a", "origin-a", { special: ["07"], first: ["00"] }),
            snapshot("source-b", "origin-a", { special: ["07"], first: ["00"] })
        ], policy, "2026-11-29T04:05:00.000Z");

        expect(result.validatedDraws).toHaveLength(0);
        expect(result.quarantinedDraws).toHaveLength(1);
        expect(result.quarantinedDraws[0].status).toBe("pending");
        expect(result.quarantinedDraws[0].reason).toBe("INSUFFICIENT_INDEPENDENT_SOURCES");
        expect(result.quarantinedDraws[0].independentOriginsCount).toBe(1);
    });

    it("validates matching results from two independent origins and preserves leading zeroes", async () => {
        const gate = new CrossSourceConsensusGate();
        const snapshots = [
            snapshot("source-a", "origin-a", { special: ["07"], first: ["00", "12"] }),
            snapshot("source-b", "origin-b", { special: ["07"], first: ["00", "12"] })
        ];
        const result = await gate.evaluate(snapshots, policy, "2026-11-29T04:05:00.000Z");

        expect(result.validatedDraws).toHaveLength(1);
        expect(result.quarantinedDraws).toHaveLength(0);
        expect(result.validatedDraws[0].results.special).toEqual(["07"]);
        expect(result.validatedDraws[0].results.first).toEqual(["00", "12"]);
        expect(result.validatedDraws[0].provenance.independentOriginsCount).toBe(2);
        expect(result.validatedDraws[0].provenance.agreeingSourceIds).toEqual(["source-a", "source-b"]);
        expect(result.validatedDraws[0].provenance.consensusHash).toMatch(/^sha256:[a-f0-9]{64}$/);
    });

    it("produces a stable consensus hash regardless of snapshot arrival order", async () => {
        const gate = new CrossSourceConsensusGate();
        const a = snapshot("source-a", "origin-a", { special: ["07"], first: ["00"] });
        const b = snapshot("source-b", "origin-b", { special: ["07"], first: ["00"] });
        const first = await gate.evaluate([a, b], policy, "2026-11-29T04:05:00.000Z");
        const second = await gate.evaluate([b, a], policy, "2026-11-29T04:06:00.000Z");

        expect(first.validatedDraws[0].provenance.consensusHash)
            .toBe(second.validatedDraws[0].provenance.consensusHash);
    });

    it("quarantines the whole draw when independent sources disagree on any tier", async () => {
        const gate = new CrossSourceConsensusGate();
        const result = await gate.evaluate([
            snapshot("source-a", "origin-a", { special: ["07"], first: ["00"] }),
            snapshot("source-b", "origin-b", { special: ["70"], first: ["00"] }),
            snapshot("source-c", "origin-c", { special: ["07"], first: ["00"] })
        ], policy, "2026-11-29T04:05:00.000Z");

        expect(result.validatedDraws).toHaveLength(0);
        expect(result.quarantinedDraws[0].status).toBe("disputed");
        expect(result.quarantinedDraws[0].reason).toBe("TIER_MISMATCH");
        expect(result.quarantinedDraws[0].conflictDetails).toBeDefined();
    });

    it("rejects malformed two-digit values instead of normalizing them", async () => {
        const gate = new CrossSourceConsensusGate();
        const result = await gate.evaluate([
            snapshot("source-a", "origin-a", { special: ["7"], first: ["00"] }),
            snapshot("source-b", "origin-b", { special: ["7"], first: ["00"] })
        ], policy, "2026-11-29T04:05:00.000Z");

        expect(result.validatedDraws).toHaveLength(0);
        expect(result.quarantinedDraws[0].reason).toBe("INVALID_TWO_DIGIT_FORMAT");
    });

    it("quarantines snapshots missing a required tier", async () => {
        const gate = new CrossSourceConsensusGate();
        const result = await gate.evaluate([
            snapshot("source-a", "origin-a", { special: ["07"] }),
            snapshot("source-b", "origin-b", { special: ["07"] })
        ], policy, "2026-11-29T04:05:00.000Z");

        expect(result.validatedDraws).toHaveLength(0);
        expect(result.quarantinedDraws[0].reason).toBe("MISSING_REQUIRED_TIERS");
    });

    it("deep-freezes validated results and nested result arrays", async () => {
        const gate = new CrossSourceConsensusGate();
        const result = await gate.evaluate([
            snapshot("source-a", "origin-a", { special: ["07"], first: ["00"] }),
            snapshot("source-b", "origin-b", { special: ["07"], first: ["00"] })
        ], policy, "2026-11-29T04:05:00.000Z");

        const draw = result.validatedDraws[0];
        expect(Object.isFrozen(draw)).toBe(true);
        expect(Object.isFrozen(draw.results)).toBe(true);
        expect(Object.isFrozen(draw.results.special)).toBe(true);
        expect(() => (draw.results.special as string[]).push("99")).toThrow();
    });
});

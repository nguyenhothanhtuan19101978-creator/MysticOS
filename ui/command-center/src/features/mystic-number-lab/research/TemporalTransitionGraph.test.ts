import { describe, expect, it } from "vitest";
import { buildTemporalTransitionGraph } from "./TemporalTransitionGraph";

const draw = (
    drawId: string,
    observedAt: string,
    symbols: readonly string[],
    scopeId = "generic:all"
) => ({
    drawId,
    status: "validated" as const,
    scopeId,
    observedAt,
    symbols
});

describe("TemporalTransitionGraph", () => {
    it("builds directed cross-pair transitions between adjacent eligible draws", () => {
        const result = buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A", "B"]),
                draw("d2", "2026-01-02T00:00:00.000Z", ["B", "C"]),
                draw("d3", "2026-01-03T00:00:00.000Z", ["A"])
            ],
            nodeUniverse: ["A", "B", "C", "D"],
            scopeId: "generic:all"
        });

        expect(result.edges).toEqual([
            { source: "A", target: "B", weight: 1, normalizedWeight: 1 / 6 },
            { source: "A", target: "C", weight: 1, normalizedWeight: 1 / 6 },
            { source: "B", target: "A", weight: 1, normalizedWeight: 1 / 6 },
            { source: "B", target: "B", weight: 1, normalizedWeight: 1 / 6 },
            { source: "B", target: "C", weight: 1, normalizedWeight: 1 / 6 },
            { source: "C", target: "A", weight: 1, normalizedWeight: 1 / 6 }
        ]);
        expect(result.adjacentDrawPairCount).toBe(2);
        expect(result.totalCrossPairContributions).toBe(6);
        expect(result.edgeWeightDenominator).toBe(6);
    });

    it("deduplicates symbols within each draw before creating cross-pairs", () => {
        const result = buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A", "A", "B", "A"]),
                draw("d2", "2026-01-02T00:00:00.000Z", ["B", "B", "C"])
            ],
            nodeUniverse: ["A", "B", "C"],
            scopeId: "generic:all"
        });

        expect(result.edges).toEqual([
            { source: "A", target: "B", weight: 1, normalizedWeight: 1 / 4 },
            { source: "A", target: "C", weight: 1, normalizedWeight: 1 / 4 },
            { source: "B", target: "B", weight: 1, normalizedWeight: 1 / 4 },
            { source: "B", target: "C", weight: 1, normalizedWeight: 1 / 4 }
        ]);
        expect(result.totalCrossPairContributions).toBe(4);
    });

    it("preserves exact symbols including leading zeroes and permits directed self-transitions", () => {
        const result = buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["07"]),
                draw("d2", "2026-01-02T00:00:00.000Z", ["07", "7"])
            ],
            nodeUniverse: ["07", "7"],
            scopeId: "generic:all"
        });

        expect(result.edges).toEqual([
            { source: "07", target: "07", weight: 1, normalizedWeight: 1 / 2 },
            { source: "07", target: "7", weight: 1, normalizedWeight: 1 / 2 }
        ]);
    });

    it("records calendar gaps without synthesizing observations or intermediate transitions", () => {
        const result = buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A"]),
                draw("d2", "2026-01-04T00:00:00.000Z", ["B"])
            ],
            nodeUniverse: ["A", "B", "C"],
            scopeId: "generic:all"
        });

        expect(result.adjacentPairs).toEqual([{
            fromDrawId: "d1",
            toDrawId: "d2",
            calendarGapDays: 2,
            crossPairContributionCount: 1
        }]);
        expect(result.edges).toEqual([
            { source: "A", target: "B", weight: 1, normalizedWeight: 1 }
        ]);
        expect(result.adjacentDrawPairCount).toBe(1);
    });

    it("keeps adjacent draw pairs with an empty symbol set but adds no synthetic edges", () => {
        const result = buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A"]),
                draw("d2", "2026-01-02T00:00:00.000Z", []),
                draw("d3", "2026-01-03T00:00:00.000Z", ["B"])
            ],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        });

        expect(result.adjacentDrawPairCount).toBe(2);
        expect(result.totalCrossPairContributions).toBe(0);
        expect(result.edges).toEqual([]);
        expect(result.nodes).toEqual([
            { symbol: "A", inDegree: 0, outDegree: 0, inStrength: 0, outStrength: 0 },
            { symbol: "B", inDegree: 0, outDegree: 0, inStrength: 0, outStrength: 0 }
        ]);
    });

    it("reports directed degree and strength with deterministic node and edge ordering", () => {
        const result = buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A", "B"]),
                draw("d2", "2026-01-02T00:00:00.000Z", ["C"]),
                draw("d3", "2026-01-03T00:00:00.000Z", ["C", "D"])
            ],
            nodeUniverse: ["D", "C", "B", "A", "E"],
            scopeId: "generic:all"
        });

        expect(result.nodes).toEqual([
            { symbol: "A", inDegree: 0, outDegree: 1, inStrength: 0, outStrength: 1 },
            { symbol: "B", inDegree: 0, outDegree: 1, inStrength: 0, outStrength: 1 },
            { symbol: "C", inDegree: 3, outDegree: 2, inStrength: 3, outStrength: 2 },
            { symbol: "D", inDegree: 1, outDegree: 0, inStrength: 1, outStrength: 0 },
            { symbol: "E", inDegree: 0, outDegree: 0, inStrength: 0, outStrength: 0 }
        ]);
    });

    it("rejects non-validated draws, scope mismatches, duplicate IDs and symbols outside the universe", () => {
        expect(() => buildTemporalTransitionGraph({
            draws: [{ ...draw("d1", "2026-01-01T00:00:00.000Z", ["A"]), status: "pending" as const }],
            nodeUniverse: ["A"],
            scopeId: "generic:all"
        })).toThrow(/validated/i);

        expect(() => buildTemporalTransitionGraph({
            draws: [draw("d1", "2026-01-01T00:00:00.000Z", ["A"], "regional:other")],
            nodeUniverse: ["A"],
            scopeId: "generic:all"
        })).toThrow(/scope/i);

        expect(() => buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A"]),
                draw("d1", "2026-01-02T00:00:00.000Z", ["A"])
            ],
            nodeUniverse: ["A"],
            scopeId: "generic:all"
        })).toThrow(/duplicate.*draw|draw.*duplicate/i);

        expect(() => buildTemporalTransitionGraph({
            draws: [draw("d1", "2026-01-01T00:00:00.000Z", ["X"])],
            nodeUniverse: ["A"],
            scopeId: "generic:all"
        })).toThrow(/universe|symbol/i);
    });

    it("rejects invalid or ambiguous chronology instead of sorting caller input", () => {
        expect(() => buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-02T00:00:00.000Z", ["A"]),
                draw("d2", "2026-01-01T00:00:00.000Z", ["B"])
            ],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        })).toThrow(/chronolog|ascending|order/i);

        expect(() => buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A"]),
                draw("d2", "2026-01-01T00:00:00.000Z", ["B"])
            ],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        })).toThrow(/chronolog|ascending|order/i);
    });

    it("requires at least two eligible draws and a non-empty declared node universe", () => {
        expect(() => buildTemporalTransitionGraph({
            draws: [draw("d1", "2026-01-01T00:00:00.000Z", ["A"])],
            nodeUniverse: ["A"],
            scopeId: "generic:all"
        })).toThrow(/two|2|adjacent/i);

        expect(() => buildTemporalTransitionGraph({
            draws: [
                draw("d1", "2026-01-01T00:00:00.000Z", ["A"]),
                draw("d2", "2026-01-02T00:00:00.000Z", ["A"])
            ],
            nodeUniverse: [],
            scopeId: "generic:all"
        })).toThrow(/universe/i);
    });

    it("is deterministic and does not mutate caller-owned inputs", () => {
        const draws = [
            draw("d1", "2026-01-01T00:00:00.000Z", ["B", "A", "A"]),
            draw("d2", "2026-01-02T00:00:00.000Z", ["C", "B"])
        ];
        const nodeUniverse = ["C", "B", "A"];
        const beforeDraws = structuredClone(draws);
        const beforeUniverse = [...nodeUniverse];
        const input = { draws, nodeUniverse, scopeId: "generic:all" };

        expect(buildTemporalTransitionGraph(input)).toEqual(buildTemporalTransitionGraph(input));
        expect(draws).toEqual(beforeDraws);
        expect(nodeUniverse).toEqual(beforeUniverse);
    });
});

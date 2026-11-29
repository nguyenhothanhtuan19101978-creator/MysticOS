import { describe, expect, it } from "vitest";
import { buildCooccurrenceGraph } from "./CooccurrenceGraph";

const draw = (drawId: string, symbols: readonly string[], scopeId = "generic:all") => ({
    drawId,
    status: "validated" as const,
    scopeId,
    symbols
});

describe("CooccurrenceGraph", () => {
    it("builds an undirected weighted graph from distinct symbols in each validated draw", () => {
        const result = buildCooccurrenceGraph({
            draws: [
                draw("d1", ["A", "B", "C"]),
                draw("d2", ["A", "B"]),
                draw("d3", ["B", "C"])
            ],
            nodeUniverse: ["A", "B", "C", "D"],
            scopeId: "generic:all"
        });

        expect(result.edges).toEqual([
            { source: "A", target: "B", weight: 2, normalizedWeight: 2 / 3 },
            { source: "A", target: "C", weight: 1, normalizedWeight: 1 / 3 },
            { source: "B", target: "C", weight: 2, normalizedWeight: 2 / 3 }
        ]);
        expect(result.eligibleDrawCount).toBe(3);
        expect(result.edgeWeightDenominator).toBe(3);
        expect(result.nodes.find(node => node.symbol === "D")).toMatchObject({
            symbol: "D", degree: 0, strength: 0, localClusteringCoefficient: 0
        });
    });

    it("deduplicates repeated symbols within one draw and never creates self-loops", () => {
        const result = buildCooccurrenceGraph({
            draws: [draw("d1", ["A", "A", "B", "B", "A"])],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        });

        expect(result.edges).toEqual([
            { source: "A", target: "B", weight: 1, normalizedWeight: 1 }
        ]);
        expect(result.edges.every(edge => edge.source !== edge.target)).toBe(true);
    });

    it("preserves exact symbol strings including leading zeroes", () => {
        const result = buildCooccurrenceGraph({
            draws: [draw("d1", ["07", "12"])],
            nodeUniverse: ["07", "12", "7"],
            scopeId: "generic:all"
        });

        expect(result.nodes.map(node => node.symbol)).toEqual(["07", "12", "7"]);
        expect(result.edges[0]).toMatchObject({ source: "07", target: "12", weight: 1 });
    });

    it("reports degree, strength and connected components using deterministic ordering", () => {
        const result = buildCooccurrenceGraph({
            draws: [
                draw("d1", ["A", "B", "C"]),
                draw("d2", ["C", "D"]),
                draw("d3", ["E", "F"])
            ],
            nodeUniverse: ["F", "E", "D", "C", "B", "A", "G"],
            scopeId: "generic:all"
        });

        expect(result.nodes.map(({ symbol, degree, strength }) => ({ symbol, degree, strength }))).toEqual([
            { symbol: "A", degree: 2, strength: 2 },
            { symbol: "B", degree: 2, strength: 2 },
            { symbol: "C", degree: 3, strength: 4 },
            { symbol: "D", degree: 1, strength: 1 },
            { symbol: "E", degree: 1, strength: 1 },
            { symbol: "F", degree: 1, strength: 1 },
            { symbol: "G", degree: 0, strength: 0 }
        ]);
        expect(result.connectedComponents).toEqual([
            ["A", "B", "C", "D"],
            ["E", "F"],
            ["G"]
        ]);
    });

    it("calculates local clustering coefficient from unweighted neighbor connectivity", () => {
        const result = buildCooccurrenceGraph({
            draws: [
                draw("d1", ["A", "B", "C"]),
                draw("d2", ["C", "D"])
            ],
            nodeUniverse: ["A", "B", "C", "D"],
            scopeId: "generic:all"
        });

        expect(result.nodes.find(node => node.symbol === "A")?.localClusteringCoefficient).toBe(1);
        expect(result.nodes.find(node => node.symbol === "C")?.localClusteringCoefficient).toBeCloseTo(1 / 3, 10);
        expect(result.nodes.find(node => node.symbol === "D")?.localClusteringCoefficient).toBe(0);
        expect(result.averageLocalClusteringCoefficient).toBeCloseTo(7 / 12, 10);
    });

    it("returns an explicit edgeless graph with isolated nodes", () => {
        const result = buildCooccurrenceGraph({
            draws: [draw("d1", ["A"]), draw("d2", [])],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        });

        expect(result.edges).toEqual([]);
        expect(result.connectedComponents).toEqual([["A"], ["B"]]);
        expect(result.averageLocalClusteringCoefficient).toBe(0);
    });

    it("rejects a draw whose status is not validated", () => {
        expect(() => buildCooccurrenceGraph({
            draws: [{ ...draw("d1", ["A", "B"]), status: "pending" as const }],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        })).toThrow(/validated/i);
    });

    it("rejects scope mismatches instead of combining incompatible draws", () => {
        expect(() => buildCooccurrenceGraph({
            draws: [draw("d1", ["A", "B"], "regional:station-1:tier-1")],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        })).toThrow(/scope/i);
    });

    it("rejects duplicate draw identities and symbols outside the declared node universe", () => {
        expect(() => buildCooccurrenceGraph({
            draws: [draw("d1", ["A"]), draw("d1", ["B"])],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        })).toThrow(/duplicate.*draw|draw.*duplicate/i);
        expect(() => buildCooccurrenceGraph({
            draws: [draw("d1", ["C"])],
            nodeUniverse: ["A", "B"],
            scopeId: "generic:all"
        })).toThrow(/universe|symbol/i);
    });

    it("is deterministic and does not mutate caller-owned inputs", () => {
        const draws = [draw("d1", ["B", "A", "A"]), draw("d2", ["C", "B"])];
        const nodeUniverse = ["C", "B", "A"];
        const beforeDraws = structuredClone(draws);
        const beforeUniverse = [...nodeUniverse];
        const input = { draws, nodeUniverse, scopeId: "generic:all" };

        expect(buildCooccurrenceGraph(input)).toEqual(buildCooccurrenceGraph(input));
        expect(draws).toEqual(beforeDraws);
        expect(nodeUniverse).toEqual(beforeUniverse);
    });
});

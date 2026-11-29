export const COOCCURRENCE_GRAPH_METHOD_ID = "same-draw-undirected-weighted-cooccurrence" as const;
export const COOCCURRENCE_GRAPH_METHOD_VERSION = "1.0.0" as const;

export interface CooccurrenceDraw {
    readonly drawId: string;
    readonly status: "validated" | "pending" | "rejected";
    readonly scopeId: string;
    readonly symbols: readonly string[];
}

export interface BuildCooccurrenceGraphInput {
    readonly draws: readonly CooccurrenceDraw[];
    readonly nodeUniverse: readonly string[];
    readonly scopeId: string;
}

export interface CooccurrenceGraphEdge {
    readonly source: string;
    readonly target: string;
    readonly weight: number;
    readonly normalizedWeight: number;
}

export interface CooccurrenceGraphNode {
    readonly symbol: string;
    readonly degree: number;
    readonly strength: number;
    readonly localClusteringCoefficient: number;
}

export interface CooccurrenceGraphResult {
    readonly methodId: typeof COOCCURRENCE_GRAPH_METHOD_ID;
    readonly methodVersion: typeof COOCCURRENCE_GRAPH_METHOD_VERSION;
    readonly scopeId: string;
    readonly eligibleDrawCount: number;
    readonly edgeWeightDenominator: number;
    readonly nodes: readonly CooccurrenceGraphNode[];
    readonly edges: readonly CooccurrenceGraphEdge[];
    readonly connectedComponents: readonly (readonly string[])[];
    readonly averageLocalClusteringCoefficient: number;
    readonly metricDefinitions: {
        readonly degree: "count of distinct adjacent nodes";
        readonly strength: "sum of incident edge weights";
        readonly clustering: "unweighted fraction of possible links present among a node's neighbors";
        readonly averageClustering: "arithmetic mean across every declared node, including isolates";
        readonly normalizedWeight: "edge weight divided by eligible draw count";
    };
    readonly limitations: readonly string[];
}

function assertNonBlank(value: string, label: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${label} must be a non-empty string.`);
    }
}

export function buildCooccurrenceGraph(input: BuildCooccurrenceGraphInput): CooccurrenceGraphResult {
    const { draws, nodeUniverse, scopeId } = input;

    assertNonBlank(scopeId, "scopeId");
    if (!Array.isArray(draws) || draws.length === 0) {
        throw new Error("At least one validated draw is required to define the normalization denominator.");
    }
    if (!Array.isArray(nodeUniverse) || nodeUniverse.length === 0) {
        throw new Error("The declared node universe must contain at least one symbol.");
    }

    const universe = new Set<string>();
    for (const symbol of nodeUniverse) {
        assertNonBlank(symbol, "Node-universe symbol");
        if (universe.has(symbol)) {
            throw new Error(`Duplicate symbol in node universe: ${symbol}`);
        }
        universe.add(symbol);
    }

    const drawIds = new Set<string>();
    for (const draw of draws) {
        assertNonBlank(draw.drawId, "Draw identity");
        if (drawIds.has(draw.drawId)) {
            throw new Error(`Duplicate draw identity: ${draw.drawId}`);
        }
        drawIds.add(draw.drawId);

        if (draw.status !== "validated") {
            throw new Error(`Draw ${draw.drawId} must have validated status.`);
        }
        if (draw.scopeId !== scopeId) {
            throw new Error(`Draw ${draw.drawId} scope does not match requested scope.`);
        }
        if (!Array.isArray(draw.symbols)) {
            throw new Error(`Draw ${draw.drawId} symbols must be an array.`);
        }
        for (const symbol of draw.symbols) {
            assertNonBlank(symbol, `Symbol in draw ${draw.drawId}`);
            if (!universe.has(symbol)) {
                throw new Error(`Symbol ${symbol} in draw ${draw.drawId} is outside the declared node universe.`);
            }
        }
    }

    const sortedSymbols = [...universe].sort();
    const weights = new Map<string, number>();

    for (const draw of draws) {
        const symbols = [...new Set(draw.symbols)].sort();
        for (let leftIndex = 0; leftIndex < symbols.length; leftIndex += 1) {
            for (let rightIndex = leftIndex + 1; rightIndex < symbols.length; rightIndex += 1) {
                const source = symbols[leftIndex];
                const target = symbols[rightIndex];
                const key = JSON.stringify([source, target]);
                weights.set(key, (weights.get(key) ?? 0) + 1);
            }
        }
    }

    const edges: CooccurrenceGraphEdge[] = [...weights.entries()]
        .map(([key, weight]) => {
            const [source, target] = JSON.parse(key) as [string, string];
            return {
                source,
                target,
                weight,
                normalizedWeight: weight / draws.length
            };
        })
        .sort((left, right) => left.source < right.source ? -1
            : left.source > right.source ? 1
                : left.target < right.target ? -1
                    : left.target > right.target ? 1 : 0);

    const neighbors = new Map<string, Set<string>>(
        sortedSymbols.map(symbol => [symbol, new Set<string>()])
    );
    const strengths = new Map<string, number>(sortedSymbols.map(symbol => [symbol, 0]));

    for (const edge of edges) {
        neighbors.get(edge.source)?.add(edge.target);
        neighbors.get(edge.target)?.add(edge.source);
        strengths.set(edge.source, (strengths.get(edge.source) ?? 0) + edge.weight);
        strengths.set(edge.target, (strengths.get(edge.target) ?? 0) + edge.weight);
    }

    const localClustering = new Map<string, number>();
    for (const symbol of sortedSymbols) {
        const adjacent = [...(neighbors.get(symbol) ?? [])].sort();
        if (adjacent.length < 2) {
            localClustering.set(symbol, 0);
            continue;
        }

        let connectedNeighborPairs = 0;
        for (let leftIndex = 0; leftIndex < adjacent.length; leftIndex += 1) {
            for (let rightIndex = leftIndex + 1; rightIndex < adjacent.length; rightIndex += 1) {
                if (neighbors.get(adjacent[leftIndex])?.has(adjacent[rightIndex])) {
                    connectedNeighborPairs += 1;
                }
            }
        }
        const possibleNeighborPairs = adjacent.length * (adjacent.length - 1) / 2;
        localClustering.set(symbol, connectedNeighborPairs / possibleNeighborPairs);
    }

    const nodes: CooccurrenceGraphNode[] = sortedSymbols.map(symbol => ({
        symbol,
        degree: neighbors.get(symbol)?.size ?? 0,
        strength: strengths.get(symbol) ?? 0,
        localClusteringCoefficient: localClustering.get(symbol) ?? 0
    }));

    const visited = new Set<string>();
    const connectedComponents: string[][] = [];
    for (const start of sortedSymbols) {
        if (visited.has(start)) continue;
        const queue = [start];
        const component: string[] = [];
        visited.add(start);
        for (let cursor = 0; cursor < queue.length; cursor += 1) {
            const current = queue[cursor];
            component.push(current);
            const adjacent = [...(neighbors.get(current) ?? [])].sort();
            for (const next of adjacent) {
                if (!visited.has(next)) {
                    visited.add(next);
                    queue.push(next);
                }
            }
        }
        connectedComponents.push(component.sort());
    }
    connectedComponents.sort((left, right) => left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : 0);

    const averageLocalClusteringCoefficient = nodes.reduce(
        (total, node) => total + node.localClusteringCoefficient,
        0
    ) / nodes.length;

    return {
        methodId: COOCCURRENCE_GRAPH_METHOD_ID,
        methodVersion: COOCCURRENCE_GRAPH_METHOD_VERSION,
        scopeId,
        eligibleDrawCount: draws.length,
        edgeWeightDenominator: draws.length,
        nodes,
        edges,
        connectedComponents,
        averageLocalClusteringCoefficient,
        metricDefinitions: {
            degree: "count of distinct adjacent nodes",
            strength: "sum of incident edge weights",
            clustering: "unweighted fraction of possible links present among a node's neighbors",
            averageClustering: "arithmetic mean across every declared node, including isolates",
            normalizedWeight: "edge weight divided by eligible draw count"
        },
        limitations: [
            "Descriptive topology only; co-occurrence does not establish causation, dependence direction, prediction, or mechanism.",
            "Each input draw contributes at most one count to a symbol pair after within-draw symbol deduplication.",
            "The caller must construct the declared node universe and draw symbols from one consistently validated dataset scope.",
            "Degree and clustering are unweighted topology metrics; edge weights are reflected in strength and normalizedWeight.",
            "Average local clustering includes every declared node, including isolated nodes and nodes with degree below two.",
            "No null model, statistical significance, empirical calibration, or universal threshold is applied."
        ]
    };
}

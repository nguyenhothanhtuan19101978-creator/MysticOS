export const TEMPORAL_TRANSITION_GRAPH_METHOD_ID = "adjacent-draw-directed-cross-pair-transition" as const;
export const TEMPORAL_TRANSITION_GRAPH_METHOD_VERSION = "1.0.0" as const;

export interface TemporalTransitionDraw {
    readonly drawId: string;
    readonly status: "validated" | "pending" | "rejected";
    readonly scopeId: string;
    /** ISO-8601 timestamp with an explicit UTC offset. */
    readonly observedAt: string;
    readonly symbols: readonly string[];
}

export interface BuildTemporalTransitionGraphInput {
    readonly draws: readonly TemporalTransitionDraw[];
    readonly nodeUniverse: readonly string[];
    readonly scopeId: string;
}

export interface TemporalTransitionGraphEdge {
    readonly source: string;
    readonly target: string;
    readonly weight: number;
    readonly normalizedWeight: number;
}

export interface TemporalTransitionGraphNode {
    readonly symbol: string;
    readonly inDegree: number;
    readonly outDegree: number;
    readonly inStrength: number;
    readonly outStrength: number;
}

export interface TemporalAdjacentDrawPair {
    readonly fromDrawId: string;
    readonly toDrawId: string;
    /** Number of complete UTC calendar days strictly between the two draw dates. */
    readonly calendarGapDays: number;
    readonly crossPairContributionCount: number;
}

export interface TemporalTransitionGraphResult {
    readonly methodId: typeof TEMPORAL_TRANSITION_GRAPH_METHOD_ID;
    readonly methodVersion: typeof TEMPORAL_TRANSITION_GRAPH_METHOD_VERSION;
    readonly scopeId: string;
    readonly eligibleDrawCount: number;
    readonly adjacentDrawPairCount: number;
    readonly totalCrossPairContributions: number;
    readonly edgeWeightDenominator: number;
    readonly nodes: readonly TemporalTransitionGraphNode[];
    readonly edges: readonly TemporalTransitionGraphEdge[];
    readonly adjacentPairs: readonly TemporalAdjacentDrawPair[];
    readonly metricDefinitions: {
        readonly direction: "source symbol in earlier draw to target symbol in immediately following supplied draw";
        readonly edgeWeight: "count of distinct cross-draw symbol-pair contributions";
        readonly normalizedWeight: "edge weight divided by total cross-pair contributions";
        readonly degree: "count of distinct incoming or outgoing adjacent symbols";
        readonly strength: "sum of incoming or outgoing edge weights";
    };
    readonly limitations: readonly string[];
}

function assertNonBlank(value: string, label: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(label + " must be a non-empty string.");
    }
}

function utcCalendarDay(timestamp: number): number {
    const date = new Date(timestamp);
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86_400_000;
}

/**
 * Descriptive directed transition graph over adjacent validated observations.
 * Input order is authoritative and must already be strictly chronological.
 * No missing observation is synthesized and no statistical inference is performed.
 */
export function buildTemporalTransitionGraph(
    input: BuildTemporalTransitionGraphInput
): TemporalTransitionGraphResult {
    const { draws, nodeUniverse, scopeId } = input;
    assertNonBlank(scopeId, "scopeId");

    if (!Array.isArray(draws)) {
        throw new Error("Draws must be supplied as an array.");
    }
    if (!Array.isArray(nodeUniverse) || nodeUniverse.length === 0) {
        throw new Error("The declared node universe must contain at least one symbol.");
    }

    const universe = new Set<string>();
    for (const symbol of nodeUniverse) {
        assertNonBlank(symbol, "Node-universe symbol");
        if (universe.has(symbol)) throw new Error("Duplicate symbol in node universe: " + symbol);
        universe.add(symbol);
    }

    const drawIds = new Set<string>();
    const timestamps: number[] = [];
    for (const draw of draws) {
        assertNonBlank(draw.drawId, "Draw identity");
        if (drawIds.has(draw.drawId)) throw new Error("Duplicate draw identity: " + draw.drawId);
        drawIds.add(draw.drawId);

        if (draw.status !== "validated") {
            throw new Error("Draw " + draw.drawId + " must have validated status.");
        }
        if (draw.scopeId !== scopeId) {
            throw new Error("Draw " + draw.drawId + " scope does not match requested scope.");
        }
        if (!Array.isArray(draw.symbols)) {
            throw new Error("Draw " + draw.drawId + " symbols must be an array.");
        }
        for (const symbol of draw.symbols) {
            assertNonBlank(symbol, "Symbol in draw " + draw.drawId);
            if (!universe.has(symbol)) {
                throw new Error("Symbol " + symbol + " in draw " + draw.drawId + " is outside the declared node universe.");
            }
        }

        const timestamp = Date.parse(draw.observedAt);
        if (!Number.isFinite(timestamp) || !/(Z|[+-]\d{2}:?\d{2})$/i.test(draw.observedAt)) {
            throw new Error("Draw " + draw.drawId + " observedAt must be a valid ISO-8601 timestamp with an explicit UTC offset.");
        }
        if (timestamps.length > 0 && timestamp <= timestamps[timestamps.length - 1]) {
            throw new Error("Draws must be supplied in strictly ascending chronological order.");
        }
        timestamps.push(timestamp);
    }

    if (draws.length < 2) {
        throw new Error("At least two validated draws are required to define adjacent transitions.");
    }

    const sortedSymbols = [...universe].sort();
    const weights = new Map<string, number>();
    const adjacentPairs: TemporalAdjacentDrawPair[] = [];
    let totalCrossPairContributions = 0;

    for (let index = 0; index < draws.length - 1; index += 1) {
        const earlier = draws[index];
        const later = draws[index + 1];
        const sources = [...new Set(earlier.symbols)].sort();
        const targets = [...new Set(later.symbols)].sort();
        const contributionCount = sources.length * targets.length;

        adjacentPairs.push({
            fromDrawId: earlier.drawId,
            toDrawId: later.drawId,
            calendarGapDays: Math.max(
                0,
                utcCalendarDay(timestamps[index + 1]) - utcCalendarDay(timestamps[index]) - 1
            ),
            crossPairContributionCount: contributionCount
        });
        totalCrossPairContributions += contributionCount;

        for (const source of sources) {
            for (const target of targets) {
                const key = JSON.stringify([source, target]);
                weights.set(key, (weights.get(key) ?? 0) + 1);
            }
        }
    }

    const edges: TemporalTransitionGraphEdge[] = [...weights.entries()]
        .map(([key, weight]) => {
            const [source, target] = JSON.parse(key) as [string, string];
            return {
                source,
                target,
                weight,
                normalizedWeight: totalCrossPairContributions > 0
                    ? weight / totalCrossPairContributions
                    : 0
            };
        })
        .sort((left, right) => left.source < right.source ? -1
            : left.source > right.source ? 1
                : left.target < right.target ? -1
                    : left.target > right.target ? 1 : 0);

    const incoming = new Map<string, Set<string>>(sortedSymbols.map(symbol => [symbol, new Set<string>()]));
    const outgoing = new Map<string, Set<string>>(sortedSymbols.map(symbol => [symbol, new Set<string>()]));
    const inStrength = new Map<string, number>(sortedSymbols.map(symbol => [symbol, 0]));
    const outStrength = new Map<string, number>(sortedSymbols.map(symbol => [symbol, 0]));

    for (const edge of edges) {
        outgoing.get(edge.source)?.add(edge.target);
        incoming.get(edge.target)?.add(edge.source);
        outStrength.set(edge.source, (outStrength.get(edge.source) ?? 0) + edge.weight);
        inStrength.set(edge.target, (inStrength.get(edge.target) ?? 0) + edge.weight);
    }

    const nodes: TemporalTransitionGraphNode[] = sortedSymbols.map(symbol => ({
        symbol,
        inDegree: incoming.get(symbol)?.size ?? 0,
        outDegree: outgoing.get(symbol)?.size ?? 0,
        inStrength: inStrength.get(symbol) ?? 0,
        outStrength: outStrength.get(symbol) ?? 0
    }));

    return {
        methodId: TEMPORAL_TRANSITION_GRAPH_METHOD_ID,
        methodVersion: TEMPORAL_TRANSITION_GRAPH_METHOD_VERSION,
        scopeId,
        eligibleDrawCount: draws.length,
        adjacentDrawPairCount: draws.length - 1,
        totalCrossPairContributions,
        edgeWeightDenominator: totalCrossPairContributions,
        nodes,
        edges,
        adjacentPairs,
        metricDefinitions: {
            direction: "source symbol in earlier draw to target symbol in immediately following supplied draw",
            edgeWeight: "count of distinct cross-draw symbol-pair contributions",
            normalizedWeight: "edge weight divided by total cross-pair contributions",
            degree: "count of distinct incoming or outgoing adjacent symbols",
            strength: "sum of incoming or outgoing edge weights"
        },
        limitations: [
            "Descriptive temporal topology only; transitions do not establish causation, dependence, prediction, or mechanism.",
            "Only adjacent supplied validated draws are connected; no missing draw or intermediate observation is synthesized.",
            "Input order is preserved and must be strictly chronological; ambiguous or duplicate timestamps are rejected.",
            "Symbols are deduplicated within each draw before cross-pair contributions are counted.",
            "Directed self-transitions are permitted when a symbol occurs in both adjacent draws.",
            "Normalized edge weights use total cross-pair contributions; an empty contribution set yields an edgeless graph with denominator zero.",
            "Calendar gaps are descriptive metadata and do not alter adjacency or create observations.",
            "No null model, significance test, calibration, threshold, forecasting, or inferential claim is applied."
        ]
    };
}

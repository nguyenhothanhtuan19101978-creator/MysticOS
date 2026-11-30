import { describe, expect, it } from "vitest";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";
import { buildConsensusTierSeries } from "./ConsensusTierSeries";

const digest = "sha256:" + "a".repeat(64);

function draw(input: {
    drawId: string;
    stationId?: string;
    drawDate: string;
    results: Readonly<Record<string, readonly string[]>>;
}) {
    return {
        drawId: input.drawId,
        stationId: input.stationId ?? "station-a",
        drawDate: input.drawDate,
        status: "validated" as const,
        validatedAt: "2026-11-30T00:00:00.000Z",
        results: input.results,
        provenance: {
            totalSnapshotsCompared: 2,
            independentOriginsCount: 2,
            agreeingSourceIds: ["source-a", "source-b"],
            agreeingUpstreamOrigins: ["origin-a", "origin-b"],
            consensusHash: digest
        }
    };
}

function dataset(draws: ReturnType<typeof draw>[], quarantinedDraws: ConsensusBatchResult["quarantinedDraws"] = []): ResearchPipelineDataset {
    return {
        datasetId: "tier-series-fixture",
        contentHash: digest,
        consensus: {
            validatedDraws: draws,
            quarantinedDraws,
            summary: {
                evaluatedDrawCount: draws.length + quarantinedDraws.length,
                validatedDrawCount: draws.length,
                pendingDrawCount: quarantinedDraws.filter(item => item.status === "pending").length,
                disputedDrawCount: quarantinedDraws.filter(item => item.status === "disputed").length
            }
        }
    };
}

describe("buildConsensusTierSeries", () => {
    it("orders draws chronologically and preserves within-draw order and leading zeroes", () => {
        const input = dataset([
            draw({ drawId: "d-03", drawDate: "2026-11-03", results: { "tier-1": ["07", "02"], "tier-2": ["91"] } }),
            draw({ drawId: "d-01", drawDate: "2026-11-01", results: { "tier-1": ["00", "08"], "tier-2": ["13"] } }),
            draw({ drawId: "d-02", drawDate: "2026-11-02", results: { "tier-1": ["05"], "tier-2": ["44", "10"] } })
        ]);

        const result = buildConsensusTierSeries(input);
        const tier1 = result.find(item => item.stationId === "station-a" && item.tierId === "tier-1");
        const tier2 = result.find(item => item.stationId === "station-a" && item.tierId === "tier-2");

        expect(tier1?.values).toEqual(["00", "08", "05", "07", "02"]);
        expect(tier1?.observations.map(item => [item.drawId, item.withinDrawPosition])).toEqual([
            ["d-01", 0], ["d-01", 1], ["d-02", 0], ["d-03", 0], ["d-03", 1]
        ]);
        expect(tier2?.values).toEqual(["13", "44", "10", "91"]);
        expect(tier1?.values).not.toContain("13");
        expect(tier2?.values).not.toContain("00");
    });

    it("never mixes stations even when their dates interleave", () => {
        const input = dataset([
            draw({ drawId: "a-01", stationId: "station-a", drawDate: "2026-11-01", results: { "tier-1": ["01"] } }),
            draw({ drawId: "b-01", stationId: "station-b", drawDate: "2026-11-01", results: { "tier-1": ["99"] } }),
            draw({ drawId: "a-02", stationId: "station-a", drawDate: "2026-11-02", results: { "tier-1": ["02"] } }),
            draw({ drawId: "b-02", stationId: "station-b", drawDate: "2026-11-02", results: { "tier-1": ["98"] } })
        ]);

        const result = buildConsensusTierSeries(input);
        expect(result.find(item => item.stationId === "station-a")?.values).toEqual(["01", "02"]);
        expect(result.find(item => item.stationId === "station-b")?.values).toEqual(["99", "98"]);
    });

    it("rejects pending or disputed draws before constructing any series", () => {
        const pending = {
            drawId: "pending-01",
            stationId: "station-a",
            drawDate: "2026-11-03",
            status: "pending" as const,
            reason: "INSUFFICIENT_INDEPENDENT_SOURCES" as const,
            snapshots: [],
            independentOriginsCount: 1
        };
        const input = dataset([
            draw({ drawId: "d-01", drawDate: "2026-11-01", results: { "tier-1": ["01"] } })
        ], [pending]);

        expect(() => buildConsensusTierSeries(input)).toThrow(/fully verified consensus batch/i);
    });

    it("rejects ambiguous same-station same-date draw order", () => {
        const input = dataset([
            draw({ drawId: "draw-b", drawDate: "2026-11-01", results: { "tier-1": ["01"] } }),
            draw({ drawId: "draw-a", drawDate: "2026-11-01", results: { "tier-1": ["02"] } })
        ]);

        expect(() => buildConsensusTierSeries(input)).toThrow(/ambiguous chronological order/i);
    });

    it("rejects impossible calendar dates instead of sorting malformed timestamps", () => {
        const input = dataset([
            draw({ drawId: "d-01", drawDate: "2026-02-30", results: { "tier-1": ["01"] } })
        ]);
        expect(() => buildConsensusTierSeries(input)).toThrow(/validated, provenance-hashed draw/i);
    });

    it("rejects inconsistent tier sets and malformed categorical values", () => {
        const inconsistent = dataset([
            draw({ drawId: "d-01", drawDate: "2026-11-01", results: { "tier-1": ["01"], "tier-2": ["02"] } }),
            draw({ drawId: "d-02", drawDate: "2026-11-02", results: { "tier-1": ["03"] } })
        ]);
        expect(() => buildConsensusTierSeries(inconsistent)).toThrow(/same tier IDs/i);

        const malformed = dataset([
            draw({ drawId: "d-01", drawDate: "2026-11-01", results: { "tier-1": ["1"] } })
        ]);
        expect(() => buildConsensusTierSeries(malformed)).toThrow(/two-digit categorical results/i);
    });
});

import { describe, expect, it } from "vitest";
import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import { createConsensusResearchDataset } from "./ConsensusResearchDataset";

const hash = "sha256:" + "a".repeat(64);

function batch(): ConsensusBatchResult {
    return {
        validatedDraws: [{
            drawId: "draw-001",
            stationId: "station-01",
            drawDate: "2026-11-29",
            status: "validated",
            validatedAt: "2026-11-30T00:00:00.000Z",
            results: { "tier-1": ["01", "09"] },
            provenance: {
                totalSnapshotsCompared: 2,
                independentOriginsCount: 2,
                agreeingSourceIds: ["source-a", "source-b"],
                agreeingUpstreamOrigins: ["origin-a", "origin-b"],
                consensusHash: hash
            }
        }],
        quarantinedDraws: [],
        summary: {
            evaluatedDrawCount: 1,
            validatedDrawCount: 1,
            pendingDrawCount: 0,
            disputedDrawCount: 0
        }
    };
}

describe("createConsensusResearchDataset", () => {
    it("derives a deterministic SHA-256 dataset identity from the complete consensus batch", async () => {
        const first = await createConsensusResearchDataset("dataset-001", batch());
        const second = await createConsensusResearchDataset("dataset-001", batch());

        expect(first.contentHash).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(first.contentHash).toBe(second.contentHash);
        expect(first.consensus.validatedDraws).toHaveLength(1);
    });

    it("changes the dataset hash when consensus evidence changes", async () => {
        const original = batch();
        const source = batch();
        const changed: ConsensusBatchResult = {
            ...source,
            validatedDraws: source.validatedDraws.map(draw => ({
                ...draw,
                provenance: { ...draw.provenance, consensusHash: "sha256:" + "b".repeat(64) }
            }))
        };

        const first = await createConsensusResearchDataset("dataset-001", original);
        const second = await createConsensusResearchDataset("dataset-001", changed);
        expect(first.contentHash).not.toBe(second.contentHash);
    });

    it("rejects summary counts that do not reconcile with consensus records", async () => {
        const source = batch();
        const invalid: ConsensusBatchResult = {
            ...source,
            summary: { ...source.summary, validatedDrawCount: 2 }
        };

        await expect(createConsensusResearchDataset("dataset-001", invalid))
            .rejects.toThrow(/summary counts/i);
    });

    it("rejects duplicate draw identities across validated and quarantined records", async () => {
        const source = batch();
        const duplicateQuarantine = {
            drawId: "draw-001",
            stationId: "station-01",
            drawDate: "2026-11-29",
            status: "pending" as const,
            reason: "INSUFFICIENT_INDEPENDENT_SOURCES" as const,
            snapshots: [],
            independentOriginsCount: 1
        };
        const invalid: ConsensusBatchResult = {
            ...source,
            quarantinedDraws: [duplicateQuarantine],
            summary: {
                ...source.summary,
                evaluatedDrawCount: 2,
                pendingDrawCount: 1
            }
        };

        await expect(createConsensusResearchDataset("dataset-001", invalid))
            .rejects.toThrow(/duplicate draw identities/i);
    });

    it("returns a detached, recursively frozen consensus snapshot", async () => {
        const input = batch();
        const dataset = await createConsensusResearchDataset("dataset-001", input);

        expect(Object.isFrozen(dataset)).toBe(true);
        expect(Object.isFrozen(dataset.consensus)).toBe(true);
        expect(Object.isFrozen(dataset.consensus.validatedDraws[0].results)).toBe(true);
        expect(() => {
            (dataset.consensus.validatedDraws[0].results as Record<string, readonly string[]>)["tier-1"] = ["99"];
        }).toThrow();
        expect(input.validatedDraws[0].results["tier-1"]).toEqual(["01", "09"]);
    });
});

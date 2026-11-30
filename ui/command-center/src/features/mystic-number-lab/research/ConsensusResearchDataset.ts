import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function deepFreeze<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
        Object.freeze(value);
    }
    return value;
}

/**
 * Derive the exact ResearchPipelineDataset shape from one completed
 * CrossSourceConsensusGate batch. The digest covers the entire consensus
 * result (validated and quarantined records, provenance and summary), so
 * changing any upstream evidence changes the dataset identity.
 *
 * This builder does not fetch sources, resolve quarantines, or make an
 * ineligible batch executable. ResearchPipelineOrchestrator remains the
 * fail-closed execution gate.
 */
export async function createConsensusResearchDataset(
    datasetId: string,
    consensus: ConsensusBatchResult
): Promise<ResearchPipelineDataset> {
    assertNonBlank(datasetId, "datasetId");
    if (!consensus || !Array.isArray(consensus.validatedDraws) ||
        !Array.isArray(consensus.quarantinedDraws) || !consensus.summary) {
        throw new Error("A complete CrossSourceConsensusGate batch is required.");
    }

    const { summary, validatedDraws, quarantinedDraws } = consensus;
    for (const [field, value] of Object.entries({
        evaluatedDrawCount: summary.evaluatedDrawCount,
        validatedDrawCount: summary.validatedDrawCount,
        pendingDrawCount: summary.pendingDrawCount,
        disputedDrawCount: summary.disputedDrawCount
    })) {
        if (!Number.isSafeInteger(value) || value < 0) {
            throw new Error("Consensus summary " + field + " must be a non-negative safe integer.");
        }
    }
    if (summary.evaluatedDrawCount !== validatedDraws.length + quarantinedDraws.length ||
        summary.validatedDrawCount !== validatedDraws.length ||
        summary.pendingDrawCount !== quarantinedDraws.filter(draw => draw.status === "pending").length ||
        summary.disputedDrawCount !== quarantinedDraws.filter(draw => draw.status === "disputed").length) {
        throw new Error("Consensus summary counts do not match the supplied draw records.");
    }

    const seenDrawIds = new Set<string>();
    for (const draw of validatedDraws) {
        assertNonBlank(draw.drawId, "validatedDraw.drawId");
        assertNonBlank(draw.stationId, "validatedDraw.stationId");
        assertNonBlank(draw.drawDate, "validatedDraw.drawDate");
        if (draw.status !== "validated" || !SHA256_PATTERN.test(draw.provenance?.consensusHash ?? "")) {
            throw new Error("Every validated consensus draw must include validated status and a SHA-256 consensus hash.");
        }
        const identity = JSON.stringify([draw.drawId, draw.stationId, draw.drawDate]);
        if (seenDrawIds.has(identity)) throw new Error("Consensus batch contains duplicate draw identities.");
        seenDrawIds.add(identity);
    }
    for (const draw of quarantinedDraws) {
        assertNonBlank(draw.drawId, "quarantinedDraw.drawId");
        assertNonBlank(draw.stationId, "quarantinedDraw.stationId");
        assertNonBlank(draw.drawDate, "quarantinedDraw.drawDate");
        if (draw.status !== "pending" && draw.status !== "disputed") {
            throw new Error("Quarantined consensus draw must be pending or disputed.");
        }
        const identity = JSON.stringify([draw.drawId, draw.stationId, draw.drawDate]);
        if (seenDrawIds.has(identity)) throw new Error("Consensus batch contains duplicate draw identities.");
        seenDrawIds.add(identity);
    }

    const canonicalConsensus = structuredClone(consensus);
    const contentHash = await hashExperimentSnapshotPayload({
        schemaVersion: 1,
        datasetId,
        consensus: canonicalConsensus
    });

    return deepFreeze({
        datasetId,
        contentHash,
        consensus: canonicalConsensus
    });
}

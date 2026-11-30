import type { ConsensusDrawRecord } from "../ingestion/CrossSourceConsensusGate";
import type { ResearchPipelineDataset } from "./ResearchPipelineOrchestrator";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

export interface ConsensusTierObservation {
    /** Position in the chronologically ordered tier stream, starting at zero. */
    readonly sequenceIndex: number;
    readonly drawId: string;
    readonly drawDate: string;
    /** Original zero-based position inside this draw's tier result array. */
    readonly withinDrawPosition: number;
    /** Kept as a two-character categorical token; leading zeroes are significant. */
    readonly value: string;
}

export interface ConsensusTierSeries {
    readonly datasetId: string;
    readonly datasetContentHash: string;
    readonly stationId: string;
    readonly tierId: string;
    readonly observationCount: number;
    readonly observations: readonly ConsensusTierObservation[];
    readonly values: readonly string[];
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function isRealIsoDate(value: string): boolean {
    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function compareStable(left: string, right: string): number {
    return left < right ? -1 : left > right ? 1 : 0;
}

function isVerifiedConsensusDataset(dataset: ResearchPipelineDataset): void {
    if (!dataset || typeof dataset !== "object") {
        throw new Error("A consensus research dataset is required.");
    }
    assertNonBlank(dataset.datasetId, "datasetId");
    if (!SHA256_PATTERN.test(dataset.contentHash)) {
        throw new Error("A verified SHA-256 dataset content hash is required.");
    }
    const batch = dataset.consensus;
    if (!batch || !Array.isArray(batch.validatedDraws) ||
        !Array.isArray(batch.quarantinedDraws) || !batch.summary) {
        throw new Error("A complete consensus batch is required.");
    }
    const { summary, validatedDraws, quarantinedDraws } = batch;
    if (validatedDraws.length === 0 ||
        quarantinedDraws.length !== 0 ||
        summary.evaluatedDrawCount !== validatedDraws.length ||
        summary.validatedDrawCount !== validatedDraws.length ||
        summary.pendingDrawCount !== 0 ||
        summary.disputedDrawCount !== 0) {
        throw new Error("Tier series require a fully verified consensus batch with no pending or disputed draws.");
    }
}

function compareDraws(left: ConsensusDrawRecord, right: ConsensusDrawRecord): number {
    return compareStable(left.drawDate, right.drawDate) ||
        compareStable(left.stationId, right.stationId) ||
        compareStable(left.drawId, right.drawId);
}

/**
 * Builds one categorical sequence per (stationId, tierId).
 *
 * Draws are ordered by ISO local drawDate ascending. Within each draw, the
 * consensus result array is preserved exactly as emitted by the consensus
 * gate. Different tiers and stations are never concatenated. Because the
 * source contract has date-only precision, multiple draws for one station on
 * the same date are rejected rather than assigned an invented intra-day order.
 */
export function buildConsensusTierSeries(
    dataset: ResearchPipelineDataset
): readonly ConsensusTierSeries[] {
    isVerifiedConsensusDataset(dataset);

    const draws = [...dataset.consensus.validatedDraws].sort(compareDraws);
    const referenceTierIds = Object.keys(draws[0].results).sort(compareStable);
    if (referenceTierIds.length === 0) {
        throw new Error("Validated consensus draws must contain at least one tier.");
    }

    const seenStationDates = new Set<string>();
    for (const draw of draws) {
        if (draw.status !== "validated" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(draw.drawDate) ||
            !SHA256_PATTERN.test(draw.provenance?.consensusHash ?? "")) {
            throw new Error("Every tier observation must originate from a validated, provenance-hashed draw.");
        }
        assertNonBlank(draw.stationId, "draw.stationId");
        assertNonBlank(draw.drawId, "draw.drawId");

        const stationDate = JSON.stringify([draw.stationId, draw.drawDate]);
        if (seenStationDates.has(stationDate)) {
            throw new Error("Multiple draws for one station on the same date have ambiguous chronological order.");
        }
        seenStationDates.add(stationDate);

        const tierIds = Object.keys(draw.results).sort(compareStable);
        if (JSON.stringify(tierIds) !== JSON.stringify(referenceTierIds)) {
            throw new Error("Every validated draw must expose the same tier IDs.");
        }
        for (const tierId of referenceTierIds) {
            const values = draw.results[tierId];
            if (!Array.isArray(values) || values.length === 0 ||
                values.some(value => typeof value !== "string" || !/^\d{2}$/.test(value))) {
                throw new Error("Tier " + tierId + " must contain non-empty, ordered two-digit categorical results.");
            }
        }
    }

    const grouped = new Map<string, ConsensusTierSeries>();
    const stationIds = [...new Set(draws.map(draw => draw.stationId))].sort(compareStable);
    for (const stationId of stationIds) {
        for (const tierId of referenceTierIds) {
            const observations: ConsensusTierObservation[] = [];
            for (const draw of draws) {
                if (draw.stationId !== stationId) continue;
                const tierValues = draw.results[tierId];
                for (let position = 0; position < tierValues.length; position += 1) {
                    observations.push({
                        sequenceIndex: observations.length,
                        drawId: draw.drawId,
                        drawDate: draw.drawDate,
                        withinDrawPosition: position,
                        value: tierValues[position]
                    });
                }
            }
            grouped.set(JSON.stringify([stationId, tierId]), Object.freeze({
                datasetId: dataset.datasetId,
                datasetContentHash: dataset.contentHash,
                stationId,
                tierId,
                observationCount: observations.length,
                observations: Object.freeze(observations),
                values: Object.freeze(observations.map(item => item.value))
            }));
        }
    }

    return Object.freeze([...grouped.values()]);
}

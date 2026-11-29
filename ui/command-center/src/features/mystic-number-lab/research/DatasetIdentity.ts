import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import type { RegionalResearchDatasetIdentity } from "../validation/ResearchEligibility";
import { validateRegionalResearchEligibility } from "../validation/ResearchEligibility";

export interface DatasetIdentityInput {
    readonly datasetVersion: string;
    readonly definition: LotteryDefinition;
    readonly draws: readonly DrawRecord[];
}

export interface DatasetIdentity {
    readonly datasetVersion: string;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
    readonly drawCount: number;
    readonly contentHash: string;
}

export type DatasetDigest = (bytes: Uint8Array) => Promise<string>;

function canonicalize(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value && typeof value === "object") {
        const record = value as Record<string, unknown>;
        return Object.keys(record).sort().reduce<Record<string, unknown>>((result, key) => {
            result[key] = canonicalize(record[key]);
            return result;
        }, {});
    }
    return value;
}

function stableJson(value: unknown): string {
    return JSON.stringify(canonicalize(value));
}

async function sha256(bytes: Uint8Array): Promise<string> {
    if (!globalThis.crypto?.subtle) throw new Error("Web Crypto SHA-256 is unavailable in this runtime.");
    const buffer = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(buffer).set(bytes);

    const digest = await globalThis.crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Build a reproducible dataset fingerprint. Draw records are chronologically
 * ordered for hashing, while each draw's number sequence is preserved exactly.
 * The digest seam permits deterministic tests without weakening production SHA-256.
 */
export async function buildDatasetIdentity(
    input: DatasetIdentityInput,
    digest: DatasetDigest = sha256
): Promise<DatasetIdentity> {
    if (!input.datasetVersion.trim()) throw new Error("datasetVersion is required.");
    if (!input.draws.length) throw new Error("At least one draw is required to identify a dataset.");

    const { definition } = input;
    const orderedDraws = [...input.draws].sort((left, right) =>
        left.drawAt.localeCompare(right.drawAt) ||
        left.drawId.localeCompare(right.drawId) ||
        left.source.sourceRecordId.localeCompare(right.source.sourceRecordId)
    );

    for (const draw of orderedDraws) {
        if (draw.lotteryTypeId !== definition.lotteryTypeId ||
            draw.regionId !== definition.regionId ||
            draw.definitionVersion !== definition.version) {
            throw new Error("Dataset contains a draw outside the selected lottery definition scope.");
        }
    }

    const payload = {
        schemaVersion: 1,
        datasetVersion: input.datasetVersion,
        lotteryTypeId: definition.lotteryTypeId,
        regionId: definition.regionId,
        definitionVersion: definition.version,
        draws: orderedDraws.map(draw => ({
            drawId: draw.drawId,
            drawAt: draw.drawAt,
            numbers: [...draw.numbers],
            sourceId: draw.source.sourceId,
            sourceRecordId: draw.source.sourceRecordId,
            sourceHash: draw.source.sourceHash
        }))
    };
    const bytes = new TextEncoder().encode(stableJson(payload));
    return {
        datasetVersion: input.datasetVersion,
        lotteryTypeId: definition.lotteryTypeId,
        regionId: definition.regionId,
        definitionVersion: definition.version,
        drawCount: orderedDraws.length,
        contentHash: "sha256:" + await digest(bytes)
    };
}


export interface RegionalDatasetIdentityInput {
    readonly datasetVersion: string;
    readonly definition: RegionalLotteryDefinition;
    readonly stationId: string;
    readonly tierIds: readonly string[];
    readonly draws: readonly RegionalLotteryDraw[];
}

/**
 * Build a reproducible identity for one regional issuer/issuance/station and
 * explicit tier selection. Validation is fail-closed; the caller's arrays and
 * records are never sorted or mutated in place. Exact prize digit strings are
 * included verbatim, so leading zeroes remain part of the identity.
 */
export async function buildRegionalDatasetIdentity(
    input: RegionalDatasetIdentityInput,
    digest: DatasetDigest = sha256
): Promise<RegionalResearchDatasetIdentity> {
    if (typeof input.datasetVersion !== "string" || !input.datasetVersion.trim()) {
        throw new Error("datasetVersion is required.");
    }
    if (!Array.isArray(input.tierIds) || input.tierIds.length === 0 ||
        input.tierIds.some(tierId => typeof tierId !== "string" || !tierId.trim())) {
        throw new Error("A non-empty explicit regional tier scope is required.");
    }

    const canonicalTierIds = [...input.tierIds].sort((left, right) => left.localeCompare(right));
    const orderedDraws = [...input.draws].sort((left, right) =>
        String(left?.drawDate ?? "").localeCompare(String(right?.drawDate ?? "")) ||
        String(left?.drawId ?? "").localeCompare(String(right?.drawId ?? ""))
    );

    // The P3 gate validates every supplied draw. Sorting only this copy makes
    // the fingerprint independent of transport/input order without filtering.
    const eligibility = validateRegionalResearchEligibility({
        definition: input.definition,
        draws: orderedDraws,
        stationId: input.stationId,
        tierIds: canonicalTierIds
    });
    const definition = input.definition;
    const canonicalDefinition = {
        schemaVersion: definition.schemaVersion,
        lotteryTypeId: definition.lotteryTypeId,
        issuerId: definition.issuerId,
        issuanceId: definition.issuanceId,
        regionId: definition.regionId,
        version: definition.version,
        effectiveFrom: definition.effectiveFrom,
        effectiveTo: definition.effectiveTo ?? null,
        timeZone: definition.timeZone,
        stationPolicy: definition.stationPolicy,
        definitionSource: {
            sourceId: definition.definitionSource.sourceId,
            sourceRecordId: definition.definitionSource.sourceRecordId,
            sourceHash: definition.definitionSource.sourceHash
        },
        prizeTiers: [...definition.prizeTiers]
            .sort((left, right) => left.tierId.localeCompare(right.tierId))
            .map(tier => ({
                tierId: tier.tierId,
                digitLength: tier.digitLength,
                resultCount: tier.resultCount
            }))
    };
    const canonicalDraws = eligibility.eligibleDraws.map(draw => ({
        drawId: draw.drawId,
        drawDate: draw.drawDate,
        stationId: draw.stationId ?? null,
        source: {
            sourceId: draw.source.sourceId,
            sourceRecordId: draw.source.sourceRecordId,
            sourceHash: draw.source.sourceHash
        },
        results: [...draw.results]
            .sort((left, right) =>
                left.tierId.localeCompare(right.tierId) ||
                left.ordinal - right.ordinal ||
                left.resultId.localeCompare(right.resultId)
            )
            .map(result => ({
                resultId: result.resultId,
                tierId: result.tierId,
                ordinal: result.ordinal,
                value: result.value
            }))
    }));
    const resultCount = canonicalDraws.reduce((total, draw) => total + draw.results.length, 0);
    const payload = {
        schemaVersion: "regional-dataset-identity/v1",
        datasetVersion: input.datasetVersion,
        definition: canonicalDefinition,
        stationId: eligibility.scope.stationId,
        tierIds: canonicalTierIds,
        draws: canonicalDraws
    };
    const bytes = new TextEncoder().encode(stableJson(payload));

    return {
        datasetVersion: input.datasetVersion,
        lotteryTypeId: definition.lotteryTypeId,
        issuerId: definition.issuerId,
        issuanceId: definition.issuanceId,
        regionId: definition.regionId,
        definitionVersion: definition.version,
        stationId: eligibility.scope.stationId,
        tierIds: canonicalTierIds,
        drawCount: eligibility.eligibleDrawCount,
        resultCount,
        contentHash: "sha256:" + await digest(bytes)
    };
}

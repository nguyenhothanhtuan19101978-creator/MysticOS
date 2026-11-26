import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";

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

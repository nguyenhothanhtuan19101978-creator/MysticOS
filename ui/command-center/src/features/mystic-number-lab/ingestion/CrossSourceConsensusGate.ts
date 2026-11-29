export type DrawVerificationStatus = "pending" | "validated" | "disputed";
export type SourceTrustTier = "primary" | "secondary" | "mirror";

export interface IngestionSourceDescriptor {
    readonly sourceId: string;
    /** Stable identity of the upstream publisher/origin; URLs are not origin identities. */
    readonly upstreamOriginId: string;
    readonly trustTier: SourceTrustTier;
}

export interface RawDrawSnapshot {
    readonly snapshotId: string;
    readonly drawId: string;
    readonly stationId: string;
    readonly drawDate: string;
    readonly source: IngestionSourceDescriptor;
    readonly fetchedAt: string;
    readonly rawChecksum: string;
    readonly tierTwoDigitResults: Readonly<Record<string, readonly string[]>>;
}

export type QuarantineReason =
    | "INSUFFICIENT_INDEPENDENT_SOURCES"
    | "TIER_MISMATCH"
    | "INVALID_TWO_DIGIT_FORMAT"
    | "MISSING_REQUIRED_TIERS";

export interface ConsensusPolicy {
    readonly minIndependentOrigins: number;
    readonly requiredTierIds: readonly string[];
    readonly strictOrderWithinTier: boolean;
}

export interface ConsensusProvenance {
    readonly totalSnapshotsCompared: number;
    readonly independentOriginsCount: number;
    readonly agreeingSourceIds: readonly string[];
    readonly agreeingUpstreamOrigins: readonly string[];
    readonly consensusHash: string;
}

export interface ConsensusDrawRecord {
    readonly drawId: string;
    readonly stationId: string;
    readonly drawDate: string;
    readonly status: "validated";
    readonly validatedAt: string;
    readonly results: Readonly<Record<string, readonly string[]>>;
    readonly provenance: ConsensusProvenance;
}

export interface QuarantineDrawRecord {
    readonly drawId: string;
    readonly stationId: string;
    readonly drawDate: string;
    readonly status: "pending" | "disputed";
    readonly reason: QuarantineReason;
    readonly snapshots: readonly RawDrawSnapshot[];
    readonly independentOriginsCount: number;
    readonly conflictDetails?: Readonly<Record<string, readonly string[]>>;
}

export interface ConsensusBatchResult {
    readonly validatedDraws: readonly ConsensusDrawRecord[];
    readonly quarantinedDraws: readonly QuarantineDrawRecord[];
    readonly summary: Readonly<{
        evaluatedDrawCount: number;
        validatedDrawCount: number;
        pendingDrawCount: number;
        disputedDrawCount: number;
    }>;
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || !value.trim()) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function isValidDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function canonicalize(value: unknown): string {
    if (value === null || typeof value === "string" || typeof value === "boolean") {
        return JSON.stringify(value);
    }
    if (typeof value === "number") {
        if (!Number.isFinite(value)) throw new Error("Canonical consensus data cannot contain non-finite numbers.");
        return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
        return "[" + value.map(item => canonicalize(item)).join(",") + "]";
    }
    if (typeof value === "object") {
        const record = value as Record<string, unknown>;
        const keys = Object.keys(record).sort();
        return "{" + keys.map(key => JSON.stringify(key) + ":" + canonicalize(record[key])).join(",") + "}";
    }
    throw new Error("Canonical consensus data contains an unsupported value.");
}

async function sha256(value: string): Promise<string> {
    const bytes = new TextEncoder().encode(value);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return "sha256:" + Array.from(new Uint8Array(digest))
        .map(byte => byte.toString(16).padStart(2, "0")).join("");
}

function deepFreeze<T>(value: T): T {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
    }
    return value;
}

function freezeSnapshot(snapshot: RawDrawSnapshot): RawDrawSnapshot {
    const results: Record<string, readonly string[]> = {};
    for (const [tierId, values] of Object.entries(snapshot.tierTwoDigitResults)) {
        results[tierId] = [...values];
    }
    return deepFreeze({
        ...snapshot,
        source: { ...snapshot.source },
        tierTwoDigitResults: results
    });
}

function normalizeForComparison(values: readonly string[], strictOrder: boolean): readonly string[] {
    return strictOrder ? [...values] : [...values].sort();
}

function sameResults(
    left: Readonly<Record<string, readonly string[]>>,
    right: Readonly<Record<string, readonly string[]>>,
    tierIds: readonly string[],
    strictOrder: boolean
): boolean {
    return tierIds.every(tierId =>
        canonicalize(normalizeForComparison(left[tierId], strictOrder)) ===
        canonicalize(normalizeForComparison(right[tierId], strictOrder))
    );
}

function conflictMap(
    snapshots: readonly RawDrawSnapshot[],
    tierIds: readonly string[]
): Readonly<Record<string, readonly string[]>> {
    const conflicts: Record<string, readonly string[]> = {};
    for (const tierId of tierIds) {
        const values = snapshots.map(snapshot =>
            snapshot.tierTwoDigitResults[tierId]?.join(",") ?? "<missing>"
        );
        if (new Set(values).size > 1) conflicts[tierId] = values;
    }
    return conflicts;
}

export class CrossSourceConsensusGate {
    async evaluate(
        snapshots: readonly RawDrawSnapshot[],
        policy: ConsensusPolicy,
        evaluatedAt: string
    ): Promise<ConsensusBatchResult> {
        if (!Array.isArray(snapshots)) throw new Error("Snapshots must be an array.");
        if (!Number.isSafeInteger(policy.minIndependentOrigins) || policy.minIndependentOrigins < 2) {
            throw new Error("Consensus policy must require at least two independent origins.");
        }
        if (!Array.isArray(policy.requiredTierIds) || policy.requiredTierIds.length === 0 ||
            policy.requiredTierIds.some(tierId => typeof tierId !== "string" || !tierId.trim()) ||
            new Set(policy.requiredTierIds).size !== policy.requiredTierIds.length) {
            throw new Error("Consensus policy requires unique, non-empty tier IDs.");
        }
        if (typeof policy.strictOrderWithinTier !== "boolean") {
            throw new Error("strictOrderWithinTier must be boolean.");
        }
        assertNonBlank(evaluatedAt, "evaluatedAt");
        if (!Number.isFinite(Date.parse(evaluatedAt))) throw new Error("evaluatedAt must be a valid timestamp.");

        const groups = new Map<string, RawDrawSnapshot[]>();
        const seenSnapshotIds = new Set<string>();
        for (const input of snapshots) {
            if (!input || typeof input !== "object") throw new Error("Every raw draw snapshot must be an object.");
            assertNonBlank(input.snapshotId, "snapshotId");
            assertNonBlank(input.drawId, "drawId");
            assertNonBlank(input.stationId, "stationId");
            if (!isValidDate(input.drawDate)) throw new Error("drawDate must be a real YYYY-MM-DD local date.");
            assertNonBlank(input.source?.sourceId, "source.sourceId");
            assertNonBlank(input.source?.upstreamOriginId, "source.upstreamOriginId");
            if (!["primary", "secondary", "mirror"].includes(input.source.trustTier)) {
                throw new Error("source.trustTier is unsupported.");
            }
            assertNonBlank(input.fetchedAt, "fetchedAt");
            if (!Number.isFinite(Date.parse(input.fetchedAt))) throw new Error("fetchedAt must be a valid timestamp.");
            if (!/^sha256:[a-f0-9]{64}$/i.test(input.rawChecksum)) throw new Error("rawChecksum must be a SHA-256 digest.");
            if (seenSnapshotIds.has(input.snapshotId)) throw new Error("snapshotId must be unique within an evaluation.");
            seenSnapshotIds.add(input.snapshotId);

            const frozen = freezeSnapshot(input);
            const key = canonicalize([frozen.drawId, frozen.stationId, frozen.drawDate]);
            const group = groups.get(key) ?? [];
            group.push(frozen);
            groups.set(key, group);
        }

        const validatedDraws: ConsensusDrawRecord[] = [];
        const quarantinedDraws: QuarantineDrawRecord[] = [];
        for (const group of groups.values()) {
            const first = group[0];
            const origins = [...new Set(group.map(item => item.source.upstreamOriginId))].sort();
            const sourceIds = [...new Set(group.map(item => item.source.sourceId))].sort();
            const base = {
                drawId: first.drawId,
                stationId: first.stationId,
                drawDate: first.drawDate,
                snapshots: deepFreeze([...group]),
                independentOriginsCount: origins.length
            };

            const missingTier = group.some(snapshot =>
                policy.requiredTierIds.some(tierId =>
                    !Object.prototype.hasOwnProperty.call(snapshot.tierTwoDigitResults, tierId) ||
                    !Array.isArray(snapshot.tierTwoDigitResults[tierId]) ||
                    snapshot.tierTwoDigitResults[tierId].length === 0
                )
            );
            if (missingTier) {
                quarantinedDraws.push(deepFreeze({
                    ...base,
                    status: "pending" as const,
                    reason: "MISSING_REQUIRED_TIERS" as const
                }));
                continue;
            }

            const invalidFormat = group.some(snapshot =>
                policy.requiredTierIds.some(tierId =>
                    snapshot.tierTwoDigitResults[tierId].some(value =>
                        typeof value !== "string" || !/^\d{2}$/.test(value)
                    )
                )
            );
            if (invalidFormat) {
                quarantinedDraws.push(deepFreeze({
                    ...base,
                    status: "disputed" as const,
                    reason: "INVALID_TWO_DIGIT_FORMAT" as const
                }));
                continue;
            }

            const reference = group[0].tierTwoDigitResults;
            const mismatch = group.some(snapshot =>
                !sameResults(reference, snapshot.tierTwoDigitResults, policy.requiredTierIds, policy.strictOrderWithinTier)
            );
            if (mismatch) {
                quarantinedDraws.push(deepFreeze({
                    ...base,
                    status: "disputed" as const,
                    reason: "TIER_MISMATCH" as const,
                    conflictDetails: conflictMap(group, policy.requiredTierIds)
                }));
                continue;
            }

            if (origins.length < policy.minIndependentOrigins) {
                quarantinedDraws.push(deepFreeze({
                    ...base,
                    status: "pending" as const,
                    reason: "INSUFFICIENT_INDEPENDENT_SOURCES" as const
                }));
                continue;
            }

            const results: Record<string, readonly string[]> = {};
            for (const tierId of [...policy.requiredTierIds].sort()) {
                const values = [...reference[tierId]];
                results[tierId] = policy.strictOrderWithinTier ? values : values.sort();
            }
            const consensusPayload = {
                drawId: first.drawId,
                stationId: first.stationId,
                drawDate: first.drawDate,
                results
            };
            const consensusHash = await sha256(canonicalize(consensusPayload));
            validatedDraws.push(deepFreeze({
                drawId: first.drawId,
                stationId: first.stationId,
                drawDate: first.drawDate,
                status: "validated" as const,
                validatedAt: new Date(evaluatedAt).toISOString(),
                results,
                provenance: {
                    totalSnapshotsCompared: group.length,
                    independentOriginsCount: origins.length,
                    agreeingSourceIds: sourceIds,
                    agreeingUpstreamOrigins: origins,
                    consensusHash
                }
            }));
        }

        validatedDraws.sort((a, b) =>
            a.drawDate.localeCompare(b.drawDate) ||
            a.stationId.localeCompare(b.stationId) ||
            a.drawId.localeCompare(b.drawId)
        );
        quarantinedDraws.sort((a, b) =>
            a.drawDate.localeCompare(b.drawDate) ||
            a.stationId.localeCompare(b.stationId) ||
            a.drawId.localeCompare(b.drawId)
        );

        return deepFreeze({
            validatedDraws,
            quarantinedDraws,
            summary: {
                evaluatedDrawCount: groups.size,
                validatedDrawCount: validatedDraws.length,
                pendingDrawCount: quarantinedDraws.filter(item => item.status === "pending").length,
                disputedDrawCount: quarantinedDraws.filter(item => item.status === "disputed").length
            }
        });
    }
}

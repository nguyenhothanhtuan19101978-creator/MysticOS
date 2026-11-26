export const MYSTIC_LOTTERY_SOURCE_EVIDENCE_SCHEMA_VERSION = 1 as const;

export type LotterySourceAuthority =
    | "regulator"
    | "official_issuer"
    | "official_regional_council"
    | "secondary";

export interface LotterySourceEvidenceRecord {
    readonly schemaVersion: typeof MYSTIC_LOTTERY_SOURCE_EVIDENCE_SCHEMA_VERSION;
    /** Stable identity of the publishing organization or source system. */
    readonly sourceId: string;
    /** Immutable identity for this captured source snapshot. */
    readonly sourceRecordId: string;
    readonly sourceVersion: string;
    readonly publisherId: string;
    readonly authority: LotterySourceAuthority;
    readonly title: string;
    readonly sourceUrl: string;
    /** SHA-256 of the exact captured bytes, encoded as sha256:<64 lowercase hex chars>. */
    readonly contentHash: string;
    /** Offset-aware timestamp at which this exact snapshot was retrieved. */
    readonly retrievedAt: string;
    /** Publisher's publication timestamp, when available. */
    readonly publishedAt?: string;
    /** Inclusive local effective dates stated by the source, when applicable. */
    readonly effectiveFrom?: string;
    readonly effectiveTo?: string;
    readonly mediaType: string;
    readonly language: string;
}


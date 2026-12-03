import type { VietnameseLotteryRegion } from "./RegionalLotteryContracts";
import type { LotteryCatalogueEvidenceReference } from "./LotteryIssuerStationContracts";

export const MYSTIC_LOTTERY_SOURCE_REGISTRY_SCHEMA_VERSION = 1 as const;

export type LotterySourceFamily =
    | "primary_official"
    | "official_regional"
    | "secondary"
    | "mirror"
    | "syndicated";

export type LotterySourceAccessPolicy =
    | "public"
    | "licensed"
    | "permission_required"
    | "unknown";

export type LotterySourceReviewStatus =
    | "draft"
    | "pending_review"
    | "approved"
    | "suspended"
    | "retired";

/**
 * Versioned identity and governance metadata for a publisher/source endpoint.
 * Captured bytes remain represented by LotterySourceEvidenceRecord; this
 * registry record is not itself a captured result or proof of authority.
 */
export interface LotterySourceRegistryEntry {
    readonly schemaVersion: typeof MYSTIC_LOTTERY_SOURCE_REGISTRY_SCHEMA_VERSION;
    readonly sourceId: string;
    readonly publisherId: string;
    readonly authority: "regulator" | "official_issuer" | "official_regional_council" | "secondary";
    readonly sourceFamily: LotterySourceFamily;
    readonly canonicalUrl: string;
    /** Source IDs whose published data this source republishes or derives from. */
    readonly upstreamSourceIds: readonly string[];
    /** Mirrors and syndicated copies must share their upstream's independence group. */
    readonly independenceGroupId: string;
    readonly supportedRegions: readonly VietnameseLotteryRegion[];
    /** Empty means no station-level scope has been asserted, not all stations. */
    readonly supportedStationIds: readonly string[];
    readonly accessPolicy: LotterySourceAccessPolicy;
    readonly reviewStatus: LotterySourceReviewStatus;
    readonly effectiveFrom: string;
    readonly effectiveTo?: string;
    /** Immutable evidence references supporting this registry declaration/review. */
    readonly reviewEvidence: readonly LotteryCatalogueEvidenceReference[];
}

export interface LotterySourceRegistryLookup {
    readonly sourceId: string;
    readonly asOfDate: string;
    readonly regionId?: VietnameseLotteryRegion;
    readonly stationId?: string;
}

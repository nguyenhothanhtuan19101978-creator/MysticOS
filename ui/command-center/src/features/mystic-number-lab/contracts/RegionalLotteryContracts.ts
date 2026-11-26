export const MYSTIC_REGIONAL_LOTTERY_SCHEMA_VERSION = 1 as const;

export type VietnameseLotteryRegion = "north" | "central" | "south";
export type LotteryStationPolicy = "single" | "multiple";
export type RegionalDrawStatus = "pending" | "validated" | "rejected";

/**
 * Regional draw results are stored as digit strings, never numbers.
 * This preserves leading zeroes and the exact published prize value.
 */
export interface LotteryPrizeTierDefinition {
    readonly tierId: string;
    readonly displayName: string;
    /** Exact number of digits in every published result for this tier. */
    readonly digitLength: number;
    readonly resultCount: number;
}

export interface RegionalDefinitionSource {
    readonly sourceId: string;
    readonly sourceRecordId: string;
    readonly sourceHash: string;
    readonly sourceUrl?: string;
}

export interface RegionalLotteryDefinition {
    readonly schemaVersion: typeof MYSTIC_REGIONAL_LOTTERY_SCHEMA_VERSION;
    readonly lotteryTypeId: string;
    /** Legal lottery issuer; definitions from different issuers are never interchangeable. */
    readonly issuerId: string;
    /** Issuance, ticket series or approved prize-plan identity. */
    readonly issuanceId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly version: string;
    /** Inclusive local effective dates in YYYY-MM-DD form. */
    readonly effectiveFrom: string;
    readonly effectiveTo?: string;
    readonly displayName: string;
    readonly timeZone: "Asia/Ho_Chi_Minh";
    readonly stationPolicy: LotteryStationPolicy;
    /** Evidence supporting this exact issuer/issuance/version definition. */
    readonly definitionSource: RegionalDefinitionSource;
    readonly prizeTiers: readonly LotteryPrizeTierDefinition[];
}

export interface RegionalDrawSource {
    readonly sourceId: string;
    readonly sourceRecordId: string;
    readonly sourceHash: string;
    readonly sourceUrl?: string;
}

export interface LotteryPrizeResult {
    readonly resultId: string;
    readonly tierId: string;
    /** One-based position within the prize tier. */
    readonly ordinal: number;
    /** Exact digit sequence as published, including leading zeroes. */
    readonly value: string;
}

export interface RegionalLotteryDraw {
    readonly schemaVersion: typeof MYSTIC_REGIONAL_LOTTERY_SCHEMA_VERSION;
    readonly drawId: string;
    readonly lotteryTypeId: string;
    readonly issuerId: string;
    readonly issuanceId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly definitionVersion: string;
    /** Local draw date in YYYY-MM-DD form. */
    readonly drawDate: string;
    /** Exact station identity for multi-station regional draws. */
    readonly stationId?: string;
    readonly results: readonly LotteryPrizeResult[];
    readonly source: RegionalDrawSource;
    readonly importedAt: string;
    readonly status: RegionalDrawStatus;
}

export interface TwoDigitProjection {
    readonly drawId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly drawDate: string;
    readonly stationId?: string;
    readonly resultId: string;
    readonly tierId: string;
    readonly ordinal: number;
    /** Last two digits of the original prize value. */
    readonly value: string;
}

export type LotteryPredictionTarget =
    | { readonly kind: "full-prize"; readonly tierIds: readonly string[] }
    | { readonly kind: "two-digit"; readonly scope: "all-prizes" | "selected-tiers"; readonly tierIds?: readonly string[] };

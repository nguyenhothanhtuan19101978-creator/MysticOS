import type { VietnameseLotteryRegion } from "./RegionalLotteryContracts";

export const MYSTIC_LOTTERY_ISSUER_STATION_SCHEMA_VERSION = 1 as const;

export interface LotteryCatalogueEvidenceReference {
    readonly sourceId: string;
    readonly sourceRecordId: string;
    readonly contentHash: string;
}

export interface LotteryIssuerCatalogueEntry {
    readonly schemaVersion: typeof MYSTIC_LOTTERY_ISSUER_STATION_SCHEMA_VERSION;
    /** Stable legal-entity identity; not a display name or guessed abbreviation. */
    readonly issuerId: string;
    readonly legalName: string;
    readonly displayName: string;
    readonly regions: readonly VietnameseLotteryRegion[];
    readonly effectiveFrom: string;
    readonly effectiveTo?: string;
    readonly evidence: readonly LotteryCatalogueEvidenceReference[];
}

export interface LotteryStationCatalogueEntry {
    readonly schemaVersion: typeof MYSTIC_LOTTERY_ISSUER_STATION_SCHEMA_VERSION;
    /** Stable station identity within its issuing organization. */
    readonly stationId: string;
    readonly issuerId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly legalName: string;
    readonly displayName: string;
    readonly timeZone: "Asia/Ho_Chi_Minh";
    readonly effectiveFrom: string;
    readonly effectiveTo?: string;
    readonly evidence: readonly LotteryCatalogueEvidenceReference[];
}

export interface LotteryIssuerLookup {
    readonly issuerId: string;
    readonly regionId?: VietnameseLotteryRegion;
    readonly drawDate: string;
}

export interface LotteryStationLookup {
    readonly stationId: string;
    readonly issuerId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly drawDate: string;
}

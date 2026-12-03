import type { LotterySourceAuthority } from "./LotterySourceEvidenceContracts";

export const MYSTIC_LOTTERY_EVIDENCE_CAPTURE_SCHEMA_VERSION = 1 as const;

export type LotteryEvidenceCaptureTargetType = "issuer" | "station" | "regional_definition" | "draw_result";

export interface LotteryEvidenceCaptureRequest {
    readonly schemaVersion: typeof MYSTIC_LOTTERY_EVIDENCE_CAPTURE_SCHEMA_VERSION;
    readonly requestId: string;
    readonly sourceId: string;
    readonly publisherId: string;
    readonly authority: LotterySourceAuthority;
    readonly sourceUrl: string;
    readonly requestedBy: string;
    readonly requestedAt: string;
    readonly purpose: string;
    readonly targetType: LotteryEvidenceCaptureTargetType;
    readonly targetId: string;
    readonly expectedMediaTypes: readonly string[];
    /** Present only for a result-page capture; persisted in the request fingerprint. */
    readonly captureKind?: "draw_result";
    readonly lotteryTypeId?: string;
    readonly drawDate?: string;
    readonly parserId?: string;
    readonly parserVersion?: string;
}

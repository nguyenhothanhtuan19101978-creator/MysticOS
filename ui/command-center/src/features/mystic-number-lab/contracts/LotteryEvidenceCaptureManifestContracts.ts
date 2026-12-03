export const MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_SCHEMA_VERSION = 1 as const;

export const MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS = 5 as const;

export type LotteryEvidenceCaptureReviewStatus = "pending_review";

export interface LotteryDrawResultCaptureContext {
    readonly captureKind: "draw_result";
    readonly lotteryTypeId: string;
    readonly drawDate: string;
    readonly parserId: string;
    readonly parserVersion: string;
}

export interface LotteryEvidenceCaptureManifest {
    readonly schemaVersion: typeof MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_SCHEMA_VERSION;
    /** Stable identity for this individual capture attempt. */
    readonly captureId: string;
    /** The request that authorized this capture attempt. */
    readonly requestId: string;
    readonly sourceId: string;
    /** New immutable snapshot identity; never reuse it for changed bytes. */
    readonly sourceRecordId: string;
    readonly publisherId: string;
    /** This is declared metadata, not proof that the publisher is authentic. */
    readonly declaredAuthority: "regulator" | "official_issuer" | "official_regional_council" | "secondary";
    readonly requestedUrl: string;
    readonly finalUrl: string;
    /** Ordered redirect destinations, excluding the original requested URL. */
    readonly redirectChain: readonly string[];
    readonly capturedAt: string;
    readonly httpStatus: number;
    readonly mediaType: string;
    readonly contentLengthBytes: number;
    /** SHA-256 of the exact response bytes, not decoded or normalized content. */
    readonly contentHash: string;
    /** Present for result-page captures so parser provenance survives beyond the request ledger. */
    readonly drawResultContext?: LotteryDrawResultCaptureContext;
    readonly etag?: string;
    readonly lastModified?: string;
    readonly captureWorkerVersion: string;
    readonly capturePolicyVersion: string;
    /** Successful captures remain pending until a separate human review step. */
    readonly reviewStatus: LotteryEvidenceCaptureReviewStatus;
}

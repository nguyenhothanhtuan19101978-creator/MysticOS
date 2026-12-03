import type { LotteryEvidenceCaptureRequest } from "./LotteryEvidenceCaptureContracts";
import type { LotteryEvidenceCaptureManifest } from "./LotteryEvidenceCaptureManifestContracts";

export const XOSOMB_CAPTURE_PARSER_ID = "xosomb-northern-xsmb-html" as const;
export const XOSOMB_CAPTURE_PARSER_VERSION = "1" as const;

export interface XosombCaptureAuthorizationBinding {
    readonly authorizationId: string;
    readonly permissionEvidence: {
        readonly sourceId: string;
        readonly sourceRecordId: string;
        readonly contentHash: string;
    };
}

/**
 * XOSOMB-specific request envelope. It is intentionally not accepted by the
 * AZ24-only shared draw-result worker until a separately reviewed adapter exists.
 */
export interface XosombAuthorizedCaptureRequest extends LotteryEvidenceCaptureRequest {
    readonly sourceId: "xosomb-candidate";
    readonly authority: "official_regional_council";
    readonly targetType: "draw_result";
    readonly captureKind: "draw_result";
    readonly lotteryTypeId: "xsmb";
    readonly drawDate: string;
    readonly parserId: typeof XOSOMB_CAPTURE_PARSER_ID;
    readonly parserVersion: typeof XOSOMB_CAPTURE_PARSER_VERSION;
    readonly authorizationBinding: XosombCaptureAuthorizationBinding;
}

/**
 * Authorization lineage attached to a future XOSOMB capture receipt.
 * The inherited receipt remains pending_review and does not authenticate the publisher.
 */
export interface XosombAuthorizedCaptureManifest extends LotteryEvidenceCaptureManifest {
    readonly sourceId: "xosomb-candidate";
    readonly declaredAuthority: "official_regional_council";
    readonly authorizationBinding: XosombCaptureAuthorizationBinding;
    readonly xosombDrawResultContext: {
        readonly captureKind: "draw_result";
        readonly lotteryTypeId: "xsmb";
        readonly drawDate: string;
        readonly parserId: typeof XOSOMB_CAPTURE_PARSER_ID;
        readonly parserVersion: typeof XOSOMB_CAPTURE_PARSER_VERSION;
    };
}

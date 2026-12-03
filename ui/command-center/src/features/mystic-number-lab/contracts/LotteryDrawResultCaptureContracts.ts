import type { LotteryEvidenceCaptureRequest } from "./LotteryEvidenceCaptureContracts";

/** A draw-result capture is deliberately distinct from issuer/station/definition evidence. */
export interface LotteryDrawResultCaptureRequest extends LotteryEvidenceCaptureRequest {
    readonly targetType: "draw_result";
    readonly captureKind: "draw_result";
    readonly lotteryTypeId: string;
    /** Local draw date in YYYY-MM-DD form, not the retrieval date. */
    readonly drawDate: string;
    readonly parserId: string;
    readonly parserVersion: string;
}

export const AZ24_XSMB_PARSER_ID = "az24-xsmb-html" as const;
export const AZ24_XSMB_PARSER_VERSION = "1" as const;

/** Initial AZ24 scope: secondary XSMB HTML evidence only. */
export const AZ24_XSMB_RESULT_CAPTURE_PROFILE = {
    sourceId: "az24-xsmb",
    publisherId: "az24",
    authority: "secondary",
    sourceUrl: "https://az24.vn/xsmb-sxmb-xo-so-mien-bac.html",
    lotteryTypeId: "xsmb",
    parserId: AZ24_XSMB_PARSER_ID,
    parserVersion: AZ24_XSMB_PARSER_VERSION,
    expectedMediaTypes: ["text/html"]
} as const;

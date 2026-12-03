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

/** Initial AZ24 scope: secondary XSMB HTML evidence only. */
export const AZ24_XSMB_RESULT_CAPTURE_PROFILE = {
    sourceId: "az24-xsmb",
    publisherId: "az24",
    authority: "secondary",
    sourceUrl: "https://az24.vn/xsmb-sxmb-xo-so-mien-bac.html",
    lotteryTypeId: "xsmb",
    parserId: "az24-xsmb-html",
    parserVersion: "1",
    expectedMediaTypes: ["text/html"]
} as const;

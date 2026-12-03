import { describe, expect, it } from "vitest";
import { AZ24_XSMB_PARSER_ID, AZ24_XSMB_PARSER_VERSION, AZ24_XSMB_RESULT_CAPTURE_PROFILE } from "../contracts/LotteryDrawResultCaptureContracts";
import type { LotteryDrawResultCaptureRequest } from "../contracts/LotteryDrawResultCaptureContracts";
import { validateLotteryDrawResultCaptureRequest } from "./validateLotteryDrawResultCaptureRequest";

const request: LotteryDrawResultCaptureRequest = {
    schemaVersion: 1,
    requestId: "az24-xsmb-2026-12-02",
    ...AZ24_XSMB_RESULT_CAPTURE_PROFILE,
    requestedBy: "operator-001",
    requestedAt: "2026-12-03T04:00:00+07:00",
    purpose: "Capture a dated secondary XSMB result page for immutable evidence review.",
    targetType: "draw_result",
    captureKind: "draw_result",
    targetId: "xsmb-2026-12-02",
    drawDate: "2026-12-02",
    parserVersion: "1"
};

describe("AZ24 XSMB draw-result capture request", () => {
    it("accepts the narrowly scoped secondary HTML capture request", () => {
        expect(validateLotteryDrawResultCaptureRequest(request).valid).toBe(true);
        expect(request.parserId).toBe(AZ24_XSMB_PARSER_ID);
        expect(request.parserVersion).toBe(AZ24_XSMB_PARSER_VERSION);
    });

    it("rejects official authority or a source outside the approved AZ24 page", () => {
        expect(validateLotteryDrawResultCaptureRequest({ ...request, authority: "official_issuer" }).valid).toBe(false);
        expect(validateLotteryDrawResultCaptureRequest({ ...request, sourceUrl: "https://example.vn/xsmb" }).valid).toBe(false);
    });

    it("rejects unsupported lottery type, non-HTML media, and a mismatched target date", () => {
        expect(validateLotteryDrawResultCaptureRequest({ ...request, lotteryTypeId: "xsmn" }).valid).toBe(false);
        expect(validateLotteryDrawResultCaptureRequest({ ...request, expectedMediaTypes: ["application/pdf"] }).valid).toBe(false);
        expect(validateLotteryDrawResultCaptureRequest({ ...request, targetId: "xsmb-2026-12-01" }).valid).toBe(false);
    });

    it("rejects invalid draw dates and missing parser provenance", () => {
        expect(validateLotteryDrawResultCaptureRequest({ ...request, drawDate: "2026-02-30", targetId: "xsmb-2026-02-30" }).valid).toBe(false);
        expect(validateLotteryDrawResultCaptureRequest({ ...request, parserVersion: "" }).valid).toBe(false);
        expect(validateLotteryDrawResultCaptureRequest({ ...request, parserVersion: "2" }).valid).toBe(false);
        expect(validateLotteryDrawResultCaptureRequest({ ...request, parserId: "unknown-parser" }).valid).toBe(false);
    });

    it("does not accept a general issuer capture as a draw-result request", () => {
        expect(validateLotteryDrawResultCaptureRequest({
            ...request,
            targetType: "issuer",
            captureKind: undefined
        }).valid).toBe(false);
    });
});

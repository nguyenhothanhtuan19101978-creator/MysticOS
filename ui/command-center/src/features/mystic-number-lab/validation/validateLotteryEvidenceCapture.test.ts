import { describe, expect, it } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../contracts/LotteryEvidenceCaptureContracts";
import { validateLotteryEvidenceCaptureRequest } from "./validateLotteryEvidenceCapture";

const request: LotteryEvidenceCaptureRequest = {
    schemaVersion: 1,
    requestId: "capture-001",
    sourceId: "official-issuer",
    publisherId: "issuer-example",
    authority: "official_issuer",
    sourceUrl: "https://issuer.example/regulations/prize-plan.pdf",
    requestedBy: "research-agent",
    requestedAt: "2026-11-26T21:00:00+07:00",
    purpose: "Capture the issuer-published prize plan for evidence review.",
    targetType: "regional_definition",
    targetId: "southern-traditional-v1",
    expectedMediaTypes: ["application/pdf"]
};

describe("lottery evidence capture request validation", () => {
    it("accepts a well-formed official source capture request", () => {
        expect(validateLotteryEvidenceCaptureRequest(request).valid).toBe(true);
    });

    it("rejects non-object requests", () => {
        const result = validateLotteryEvidenceCaptureRequest(null);
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues[0].code).toBe("LOTTERY_EVIDENCE_CAPTURE_REQUEST_NOT_OBJECT");
    });

    it("rejects non-HTTPS URLs and embedded credentials", () => {
        expect(validateLotteryEvidenceCaptureRequest({ ...request, sourceUrl: "http://issuer.example/file.pdf" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureRequest({ ...request, sourceUrl: "https://user:secret@issuer.example/file.pdf" }).valid).toBe(false);
    });

    it("requires an explicit timezone and a real calendar date", () => {
        expect(validateLotteryEvidenceCaptureRequest({ ...request, requestedAt: "2026-11-26T21:00:00" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureRequest({ ...request, requestedAt: "2026-02-30T21:00:00+07:00" }).valid).toBe(false);
    });

    it("rejects unsupported authority and target types", () => {
        expect(validateLotteryEvidenceCaptureRequest({ ...request, authority: "unknown" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureRequest({ ...request, targetType: "weekday" }).valid).toBe(false);
    });

    it("requires unique valid media types and a non-empty purpose", () => {
        expect(validateLotteryEvidenceCaptureRequest({ ...request, expectedMediaTypes: ["application/pdf", "application/pdf"] }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureRequest({ ...request, expectedMediaTypes: ["pdf"] }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureRequest({ ...request, purpose: "  " }).valid).toBe(false);
    });
});

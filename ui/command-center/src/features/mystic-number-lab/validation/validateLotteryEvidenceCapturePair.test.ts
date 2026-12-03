import { describe, expect, it } from "vitest";
import type { LotteryEvidenceCaptureRequest } from "../contracts/LotteryEvidenceCaptureContracts";
import type { LotteryEvidenceCaptureManifest } from "../contracts/LotteryEvidenceCaptureManifestContracts";
import { validateLotteryEvidenceCapturePair } from "./validateLotteryEvidenceCapturePair";

const request: LotteryEvidenceCaptureRequest = {
    schemaVersion: 1,
    requestId: "capture-request-001",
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

const manifest: LotteryEvidenceCaptureManifest = {
    schemaVersion: 1,
    captureId: "capture-run-001",
    requestId: request.requestId,
    sourceId: request.sourceId,
    sourceRecordId: "issuer-document-snapshot-001",
    publisherId: request.publisherId,
    declaredAuthority: request.authority,
    requestedUrl: request.sourceUrl,
    finalUrl: request.sourceUrl,
    redirectChain: [],
    capturedAt: "2026-11-26T21:30:00+07:00",
    httpStatus: 200,
    mediaType: "application/pdf",
    contentLengthBytes: 4096,
    contentHash: "sha256:" + "a".repeat(64),
    captureWorkerVersion: "capture-worker-v1",
    capturePolicyVersion: "https-policy-v1",
    reviewStatus: "pending_review"
};

describe("lottery evidence capture request/manifest binding", () => {
    it("accepts a manifest bound to the exact validated request", () => {
        expect(validateLotteryEvidenceCapturePair(request, manifest).valid).toBe(true);
    });

    it("rejects a manifest from a different request or source", () => {
        const result = validateLotteryEvidenceCapturePair(request, { ...manifest, requestId: "other-request" });
        expect(result.valid).toBe(false);
        if (!result.valid) expect(result.issues.some(issue => issue.code === "LOTTERY_EVIDENCE_CAPTURE_REQUEST_MANIFEST_MISMATCH")).toBe(true);
    });

    it("rejects publisher and declared authority mismatches", () => {
        expect(validateLotteryEvidenceCapturePair(request, { ...manifest, publisherId: "other-publisher" }).valid).toBe(false);
        expect(validateLotteryEvidenceCapturePair(request, { ...manifest, declaredAuthority: "secondary" }).valid).toBe(false);
    });

    it("rejects a requested URL mismatch even when the final URL is otherwise valid", () => {
        expect(validateLotteryEvidenceCapturePair(request, { ...manifest, requestedUrl: "https://other.example/file.pdf", finalUrl: "https://other.example/file.pdf" }).valid).toBe(false);
    });

    it("binds draw-result parser provenance to the exact authorized capture request", () => {
        const drawRequest = {
            ...request,
            requestId: "az24-xsmb-2026-12-02",
            sourceId: "az24-xsmb",
            publisherId: "az24",
            authority: "secondary" as const,
            sourceUrl: "https://az24.vn/xsmb-sxmb-xo-so-mien-bac.html",
            purpose: "Capture secondary XSMB results for review.",
            targetType: "draw_result" as const,
            targetId: "xsmb-2026-12-02",
            expectedMediaTypes: ["text/html"],
            captureKind: "draw_result" as const,
            lotteryTypeId: "xsmb",
            drawDate: "2026-12-02",
            parserId: "az24-xsmb-html",
            parserVersion: "1"
        };
        const drawManifest = {
            ...manifest,
            requestId: drawRequest.requestId,
            sourceId: drawRequest.sourceId,
            publisherId: drawRequest.publisherId,
            declaredAuthority: "secondary" as const,
            requestedUrl: drawRequest.sourceUrl,
            finalUrl: drawRequest.sourceUrl,
            mediaType: "text/html",
            drawResultContext: {
                captureKind: "draw_result" as const,
                lotteryTypeId: "xsmb",
                drawDate: "2026-12-02",
                parserId: "az24-xsmb-html",
                parserVersion: "1"
            }
        };
        expect(validateLotteryEvidenceCapturePair(drawRequest, drawManifest).valid).toBe(true);
        expect(validateLotteryEvidenceCapturePair(drawRequest, {
            ...drawManifest,
            drawResultContext: { ...drawManifest.drawResultContext, parserVersion: "2" }
        }).valid).toBe(false);
        expect(validateLotteryEvidenceCapturePair(drawRequest, {
            ...drawManifest,
            drawResultContext: undefined
        }).valid).toBe(false);
        expect(validateLotteryEvidenceCapturePair(drawRequest, {
            ...drawManifest,
            redirectChain: ["https://untrusted.example/redirect"],
            finalUrl: "https://untrusted.example/redirect"
        }).valid).toBe(false);
    });

    it("rejects media types that the request did not authorize", () => {
        expect(validateLotteryEvidenceCapturePair(request, { ...manifest, mediaType: "text/html" }).valid).toBe(false);
    });
});

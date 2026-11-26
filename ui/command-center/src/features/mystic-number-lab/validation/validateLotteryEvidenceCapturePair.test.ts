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

    it("rejects media types that the request did not authorize", () => {
        expect(validateLotteryEvidenceCapturePair(request, { ...manifest, mediaType: "text/html" }).valid).toBe(false);
    });
});

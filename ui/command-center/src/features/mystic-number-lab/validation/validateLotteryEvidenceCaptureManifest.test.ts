import { describe, expect, it } from "vitest";
import type { LotteryEvidenceCaptureManifest } from "../contracts/LotteryEvidenceCaptureManifestContracts";
import { validateLotteryEvidenceCaptureManifest } from "./validateLotteryEvidenceCaptureManifest";

const manifest: LotteryEvidenceCaptureManifest = {
    schemaVersion: 1,
    captureId: "capture-run-001",
    requestId: "capture-request-001",
    sourceId: "official-issuer",
    sourceRecordId: "issuer-document-snapshot-001",
    publisherId: "issuer-example",
    declaredAuthority: "official_issuer",
    requestedUrl: "https://issuer.example/regulations/prize-plan.pdf",
    finalUrl: "https://issuer.example/regulations/prize-plan.pdf",
    redirectChain: [],
    capturedAt: "2026-11-26T21:30:00+07:00",
    httpStatus: 200,
    mediaType: "application/pdf",
    contentLengthBytes: 4096,
    contentHash: "sha256:" + "a".repeat(64),
    etag: "\"v1\"",
    captureWorkerVersion: "capture-worker-v1",
    capturePolicyVersion: "https-policy-v1",
    reviewStatus: "pending_review"
};

describe("lottery evidence capture manifest validation", () => {
    it("accepts a well-formed successful capture receipt awaiting review", () => {
        expect(validateLotteryEvidenceCaptureManifest(manifest).valid).toBe(true);
    });

    it("rejects non-object values and unsupported schemas", () => {
        expect(validateLotteryEvidenceCaptureManifest(null).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, schemaVersion: 2 }).valid).toBe(false);
    });

    it("rejects non-HTTPS URLs and credential-bearing URLs", () => {
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, requestedUrl: "http://issuer.example/file.pdf" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, finalUrl: "https://user:secret@issuer.example/file.pdf" }).valid).toBe(false);
    });

    it("requires the final URL to agree with the recorded redirect chain", () => {
        expect(validateLotteryEvidenceCaptureManifest({
            ...manifest,
            redirectChain: ["https://cdn.issuer.example/file.pdf"],
            finalUrl: "https://issuer.example/regulations/prize-plan.pdf"
        }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({
            ...manifest,
            redirectChain: ["https://cdn.issuer.example/file.pdf"],
            finalUrl: "https://cdn.issuer.example/file.pdf"
        }).valid).toBe(true);
    });

    it("rejects excessive redirects and non-HTTPS redirect destinations", () => {
        expect(validateLotteryEvidenceCaptureManifest({
            ...manifest,
            redirectChain: Array.from({ length: 6 }, (_, index) => "https://issuer.example/" + index),
            finalUrl: "https://issuer.example/5"
        }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, redirectChain: ["http://issuer.example/file.pdf"] }).valid).toBe(false);
    });

    it("rejects failed HTTP responses, invalid byte lengths and malformed hashes", () => {
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, httpStatus: 404 }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, contentLengthBytes: 0 }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, contentLengthBytes: Number.MAX_SAFE_INTEGER + 1 }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, contentHash: "sha256:ABC" }).valid).toBe(false);
    });

    it("requires a real timezone-aware capture time and a pending review state", () => {
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, capturedAt: "2026-02-30T21:30:00+07:00" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, capturedAt: "2026-11-26T21:30:00" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, reviewStatus: "approved" }).valid).toBe(false);
    });

    it("validates optional draw-result parser provenance as secondary HTML evidence", () => {
        const drawResultContext = {
            captureKind: "draw_result" as const,
            lotteryTypeId: "xsmb",
            drawDate: "2026-12-02",
            parserId: "az24-xsmb-html",
            parserVersion: "1"
        };
        expect(validateLotteryEvidenceCaptureManifest({
            ...manifest,
            declaredAuthority: "secondary",
            mediaType: "text/html",
            drawResultContext
        }).valid).toBe(true);
        expect(validateLotteryEvidenceCaptureManifest({
            ...manifest,
            declaredAuthority: "official_issuer",
            mediaType: "text/html",
            drawResultContext
        }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({
            ...manifest,
            declaredAuthority: "secondary",
            mediaType: "text/html",
            drawResultContext: { ...drawResultContext, drawDate: "2026-02-30" }
        }).valid).toBe(false);
    });

    it("keeps declared authority as metadata and validates required worker provenance", () => {
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, declaredAuthority: "unknown" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, captureWorkerVersion: "" }).valid).toBe(false);
        expect(validateLotteryEvidenceCaptureManifest({ ...manifest, capturePolicyVersion: "" }).valid).toBe(false);
    });
});

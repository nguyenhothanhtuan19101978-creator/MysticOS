import type { LotteryEvidenceCaptureRequest } from "../contracts/LotteryEvidenceCaptureContracts";
import type { LotteryEvidenceCaptureManifest } from "../contracts/LotteryEvidenceCaptureManifestContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";
import { validateLotteryEvidenceCaptureRequest } from "./validateLotteryEvidenceCapture";
import { validateLotteryEvidenceCaptureManifest } from "./validateLotteryEvidenceCaptureManifest";

export interface LotteryEvidenceCapturePair {
    readonly request: LotteryEvidenceCaptureRequest;
    readonly manifest: LotteryEvidenceCaptureManifest;
}

/** Ensures a capture receipt is bound to the exact validated request that authorized it. */
export function validateLotteryEvidenceCapturePair(
    requestValue: unknown,
    manifestValue: unknown
): ValidationResult<LotteryEvidenceCapturePair> {
    const requestResult = validateLotteryEvidenceCaptureRequest(requestValue);
    const manifestResult = validateLotteryEvidenceCaptureManifest(manifestValue);
    const issues: ValidationIssue[] = [];

    if (!requestResult.valid) {
        issues.push(...requestResult.issues.map(issue => ({
            ...issue,
            path: "request." + issue.path
        })));
    }
    if (!manifestResult.valid) {
        issues.push(...manifestResult.issues.map(issue => ({
            ...issue,
            path: "manifest." + issue.path
        })));
    }
    if (issues.length) return validationFailure(issues);
    if (requestResult.valid === false) {
        return validationFailure(requestResult.issues.map(issue => ({
            ...issue,
            path: "request." + issue.path
        })));
    }
    if (manifestResult.valid === false) {
        return validationFailure(manifestResult.issues.map(issue => ({
            ...issue,
            path: "manifest." + issue.path
        })));
    }

    const request = requestResult.value;
    const manifest = manifestResult.value;
    const links: readonly [string, unknown, unknown][] = [
        ["requestId", manifest.requestId, request.requestId],
        ["sourceId", manifest.sourceId, request.sourceId],
        ["publisherId", manifest.publisherId, request.publisherId],
        ["declaredAuthority", manifest.declaredAuthority, request.authority],
        ["requestedUrl", manifest.requestedUrl, request.sourceUrl]
    ];

    for (const [field, actual, expected] of links) {
        if (actual !== expected) {
            issues.push({
                code: "LOTTERY_EVIDENCE_CAPTURE_REQUEST_MANIFEST_MISMATCH",
                path: "manifest." + field,
                message: "Capture manifest " + field + " must match the validated capture request.",
                severity: "error"
            });
        }
    }

    if (!request.expectedMediaTypes.some(type => type.toLowerCase() === manifest.mediaType.toLowerCase())) {
        issues.push({
            code: "LOTTERY_EVIDENCE_CAPTURE_MEDIA_TYPE_NOT_EXPECTED",
            path: "manifest.mediaType",
            message: "Captured mediaType must be one of the media types authorized by the request.",
            severity: "error"
        });
    }

    if (issues.length) return validationFailure(issues);

    if (request.targetType === "draw_result") {
        const context = manifest.drawResultContext;
        const expected = {
            captureKind: request.captureKind,
            lotteryTypeId: request.lotteryTypeId,
            drawDate: request.drawDate,
            parserId: request.parserId,
            parserVersion: request.parserVersion
        };
        const allowedHosts = new Set(["az24.vn", "www.az24.vn"]);
        const resultPageDestinations = [manifest.finalUrl, ...manifest.redirectChain];
        if (resultPageDestinations.some(destination => {
            try { return !allowedHosts.has(new URL(destination).hostname.toLowerCase()); }
            catch { return true; }
        })) {
            issues.push({
                code: "AZ24_DRAW_RESULT_REDIRECT_HOST_NOT_ALLOWED",
                path: "manifest.redirectChain",
                message: "AZ24 result captures may redirect only within the approved AZ24 hostnames.",
                severity: "error"
            });
        }
        if (!context || context.captureKind !== expected.captureKind ||
            context.lotteryTypeId !== expected.lotteryTypeId ||
            context.drawDate !== expected.drawDate ||
            context.parserId !== expected.parserId ||
            context.parserVersion !== expected.parserVersion) {
            issues.push({
                code: "LOTTERY_DRAW_RESULT_CAPTURE_CONTEXT_MISMATCH",
                path: "manifest.drawResultContext",
                message: "Draw-result manifest context must exactly match the authorized request and parser version.",
                severity: "error"
            });
        }
    } else if (manifest.drawResultContext !== undefined) {
        issues.push({
            code: "UNEXPECTED_LOTTERY_DRAW_RESULT_CAPTURE_CONTEXT",
            path: "manifest.drawResultContext",
            message: "A non-result capture request cannot produce draw-result parser context.",
            severity: "error"
        });
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess({ request, manifest });
}

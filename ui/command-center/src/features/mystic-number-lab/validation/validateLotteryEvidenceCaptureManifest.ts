import type { LotteryEvidenceCaptureManifest } from "../contracts/LotteryEvidenceCaptureManifestContracts";
import { MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS } from "../contracts/LotteryEvidenceCaptureManifestContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const HASH = /^sha256:[a-f0-9]{64}$/;
const MEDIA_TYPE = /^[\w.+-]+\/[\w.+-]+$/;

function isHttpsUrl(value: unknown): value is string {
    if (typeof value !== "string") return false;
    try {
        const url = new URL(value);
        return url.protocol === "https:" && Boolean(url.hostname) && !url.username && !url.password;
    } catch {
        return false;
    }
}

function isOffsetTimestamp(value: unknown): value is string {
    if (typeof value !== "string") return false;
    const match = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.exec(value);
    if (!match) return false;
    const date = new Date(match[1] + "T00:00:00.000Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== match[1]) return false;
    if ((match[2].startsWith("+14:") || match[2].startsWith("-14:")) && !match[2].endsWith(":00")) return false;
    return Number.isFinite(Date.parse(value));
}

/**
 * Validates the shape and internal consistency of a capture receipt.
 * It does not fetch bytes, verify the digest, enforce DNS/IP policy, or authenticate a publisher.
 */
export function validateLotteryEvidenceCaptureManifest(value: unknown): ValidationResult<LotteryEvidenceCaptureManifest> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{
            code: "LOTTERY_EVIDENCE_CAPTURE_MANIFEST_NOT_OBJECT",
            path: "$",
            message: "Evidence capture manifest must be an object.",
            severity: "error"
        }]);
    }

    const record = value as Record<string, unknown>;
    const issues: ValidationIssue[] = [];

    if (record.schemaVersion !== 1) {
        issues.push({ code: "UNSUPPORTED_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_SCHEMA", path: "schemaVersion", message: "Only evidence capture manifest schema version 1 is supported.", severity: "error" });
    }

    for (const field of ["captureId", "requestId", "sourceId", "sourceRecordId", "publisherId", "captureWorkerVersion", "capturePolicyVersion"] as const) {
        if (typeof record[field] !== "string" || !ID.test(record[field] as string)) {
            issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_ID", path: field, message: field + " must be a valid stable identifier.", severity: "error" });
        }
    }

    if (!["regulator", "official_issuer", "official_regional_council", "secondary"].includes(String(record.declaredAuthority))) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_AUTHORITY", path: "declaredAuthority", message: "declaredAuthority must be a supported declared source authority class.", severity: "error" });
    }

    for (const field of ["requestedUrl", "finalUrl"] as const) {
        if (!isHttpsUrl(record[field])) {
            issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_URL", path: field, message: field + " must be a valid HTTPS URL without embedded credentials.", severity: "error" });
        }
    }

    if (!Array.isArray(record.redirectChain) ||
        record.redirectChain.length > MYSTIC_LOTTERY_EVIDENCE_CAPTURE_MAX_REDIRECTS ||
        record.redirectChain.some(url => !isHttpsUrl(url))) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_REDIRECT_CHAIN", path: "redirectChain", message: "redirectChain must contain at most five valid HTTPS redirect destinations.", severity: "error" });
    } else {
        const chain = record.redirectChain as string[];
        const expectedFinalUrl = chain.length ? chain[chain.length - 1] : record.requestedUrl;
        if (isHttpsUrl(record.finalUrl) && record.finalUrl !== expectedFinalUrl) {
            issues.push({ code: "LOTTERY_EVIDENCE_CAPTURE_FINAL_URL_MISMATCH", path: "finalUrl", message: "finalUrl must equal the last redirect destination, or requestedUrl when there were no redirects.", severity: "error" });
        }
    }

    if (!isOffsetTimestamp(record.capturedAt)) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MANIFEST_TIMESTAMP", path: "capturedAt", message: "capturedAt must be a real ISO timestamp with an explicit timezone.", severity: "error" });
    }

    if (!Number.isInteger(record.httpStatus) || (record.httpStatus as number) < 200 || (record.httpStatus as number) >= 300) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_HTTP_STATUS", path: "httpStatus", message: "Only successful 2xx HTTP responses may produce a capture manifest.", severity: "error" });
    }

    if (typeof record.mediaType !== "string" || !MEDIA_TYPE.test(record.mediaType)) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MEDIA_TYPE", path: "mediaType", message: "mediaType must be a valid type/subtype value.", severity: "error" });
    }

    if (!Number.isSafeInteger(record.contentLengthBytes) || (record.contentLengthBytes as number) <= 0) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_CONTENT_LENGTH", path: "contentLengthBytes", message: "contentLengthBytes must be a positive safe integer measured from the captured response bytes.", severity: "error" });
    }

    if (typeof record.contentHash !== "string" || !HASH.test(record.contentHash)) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_CONTENT_HASH", path: "contentHash", message: "contentHash must use sha256 followed by exactly 64 lowercase hexadecimal characters.", severity: "error" });
    }

    for (const field of ["etag", "lastModified"] as const) {
        if (record[field] !== undefined && (typeof record[field] !== "string" || !(record[field] as string).trim())) {
            issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_HTTP_METADATA", path: field, message: field + " must be a non-empty string when provided.", severity: "error" });
        }
    }

    if (record.drawResultContext !== undefined) {
        const context = record.drawResultContext;
        if (!context || typeof context !== "object" || Array.isArray(context)) {
            issues.push({ code: "INVALID_DRAW_RESULT_CAPTURE_CONTEXT", path: "drawResultContext", message: "drawResultContext must be an object when provided.", severity: "error" });
        } else {
            const draw = context as Record<string, unknown>;
            if (draw.captureKind !== "draw_result" || draw.lotteryTypeId !== "xsmb" ||
                typeof draw.drawDate !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(draw.drawDate) ||
                !Number.isFinite(Date.parse(draw.drawDate + "T00:00:00.000Z")) ||
                new Date(draw.drawDate + "T00:00:00.000Z").toISOString().slice(0, 10) !== draw.drawDate ||
                typeof draw.parserId !== "string" || !ID.test(draw.parserId) ||
                typeof draw.parserVersion !== "string" || !ID.test(draw.parserVersion)) {
                issues.push({ code: "INVALID_DRAW_RESULT_CAPTURE_CONTEXT", path: "drawResultContext", message: "drawResultContext must contain a valid XSMB draw date and stable parser provenance.", severity: "error" });
            }
            if (record.declaredAuthority !== "secondary" || record.mediaType !== "text/html") {
                issues.push({ code: "INVALID_DRAW_RESULT_CAPTURE_EVIDENCE_CLASS", path: "drawResultContext", message: "XSMB result-page snapshots must remain secondary text/html evidence.", severity: "error" });
            }
        }
    }

    if (record.reviewStatus !== "pending_review") {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_REVIEW_STATUS", path: "reviewStatus", message: "A new capture manifest must remain pending_review until independent review.", severity: "error" });
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotteryEvidenceCaptureManifest);
}

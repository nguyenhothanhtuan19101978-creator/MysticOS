import type { LotteryEvidenceCaptureRequest } from "../contracts/LotteryEvidenceCaptureContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const MEDIA_TYPE = /^[\\w.+-]+\\/[\\w.+-]+$/;
const AUTHORITIES = ["regulator", "official_issuer", "official_regional_council", "secondary"] as const;
const TARGET_TYPES = ["issuer", "station", "regional_definition"] as const;

function isOffsetTimestamp(value: unknown): value is string {
    if (typeof value !== "string") return false;
    const match = /^(\\d{4}-\\d{2}-\\d{2})T(?:[01]\\d|2[0-3]):[0-5]\\d:[0-5]\\d(?:\\.\\d{1,3})?(Z|[+-](?:0\\d|1[0-4]):[0-5]\\d)$/.exec(value);
    if (!match) return false;
    const date = new Date(match[1] + "T00:00:00.000Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== match[1]) return false;
    if ((match[2].startsWith("+14:") || match[2].startsWith("-14:")) && !match[2].endsWith(":00")) return false;
    return Number.isFinite(Date.parse(value));
}

export function validateLotteryEvidenceCaptureRequest(value: unknown): ValidationResult<LotteryEvidenceCaptureRequest> {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{ code: "LOTTERY_EVIDENCE_CAPTURE_REQUEST_NOT_OBJECT", path: "$", message: "Evidence capture request must be an object.", severity: "error" }]);
    }

    const record = value as Record<string, unknown>;
    const issues: ValidationIssue[] = [];

    if (record.schemaVersion !== 1) issues.push({ code: "UNSUPPORTED_LOTTERY_EVIDENCE_CAPTURE_SCHEMA", path: "schemaVersion", message: "Only evidence capture request schema version 1 is supported.", severity: "error" });

    for (const field of ["requestId", "sourceId", "publisherId", "requestedBy", "targetId"] as const) {
        if (typeof record[field] !== "string" || !ID.test(record[field] as string)) {
            issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_ID", path: field, message: field + " must be a valid stable identifier.", severity: "error" });
        }
    }

    if (!AUTHORITIES.includes(record.authority as typeof AUTHORITIES[number])) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_AUTHORITY", path: "authority", message: "authority must be a supported source authority class.", severity: "error" });
    }
    if (typeof record.sourceUrl !== "string") {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_URL", path: "sourceUrl", message: "sourceUrl must be a valid HTTPS URL without credentials.", severity: "error" });
    } else {
        try {
            const url = new URL(record.sourceUrl);
            if (url.protocol !== "https:" || !url.hostname || url.username || url.password) throw new Error("Invalid source URL");
        } catch {
            issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_URL", path: "sourceUrl", message: "sourceUrl must be a valid HTTPS URL without credentials.", severity: "error" });
        }
    }
    if (!isOffsetTimestamp(record.requestedAt)) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_REQUESTED_AT", path: "requestedAt", message: "requestedAt must be an ISO timestamp with an explicit timezone.", severity: "error" });
    }
    if (typeof record.purpose !== "string" || !record.purpose.trim()) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_PURPOSE", path: "purpose", message: "purpose must explain why this source is being captured.", severity: "error" });
    }
    if (!TARGET_TYPES.includes(record.targetType as typeof TARGET_TYPES[number])) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_TARGET_TYPE", path: "targetType", message: "targetType must be issuer, station or regional_definition.", severity: "error" });
    }
    if (!Array.isArray(record.expectedMediaTypes) || record.expectedMediaTypes.length === 0 ||
        record.expectedMediaTypes.some(item => typeof item !== "string" || !MEDIA_TYPE.test(item)) ||
        new Set(record.expectedMediaTypes).size !== record.expectedMediaTypes.length) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MEDIA_TYPES", path: "expectedMediaTypes", message: "expectedMediaTypes must contain unique valid media types.", severity: "error" });
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotteryEvidenceCaptureRequest);
}

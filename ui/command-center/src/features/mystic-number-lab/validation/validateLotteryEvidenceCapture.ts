import type { LotteryEvidenceCaptureRequest } from "../contracts/LotteryEvidenceCaptureContracts";
import { AZ24_XSMB_PARSER_ID, AZ24_XSMB_PARSER_VERSION } from "../contracts/LotteryDrawResultCaptureContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const MEDIA_TYPE = /^[\w.+-]+\/[\w.+-]+$/;
const AUTHORITIES = ["regulator", "official_issuer", "official_regional_council", "secondary"] as const;
const TARGET_TYPES = ["issuer", "station", "regional_definition", "draw_result"] as const;

function isOffsetTimestamp(value: unknown): value is string {
    if (typeof value !== "string") return false;
    const match = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.exec(value);
    if (!match) return false;
    const date = new Date(match[1] + "T00:00:00.000Z");
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== match[1]) return false;
    if ((match[2].startsWith("+14:") || match[2].startsWith("-14:")) && !match[2].endsWith(":00")) return false;
    return Number.isFinite(Date.parse(value));
}

function isCalendarDate(value: unknown): value is string {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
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
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_TARGET_TYPE", path: "targetType", message: "targetType must be issuer, station, regional_definition or draw_result.", severity: "error" });
    }
    if (!Array.isArray(record.expectedMediaTypes) || record.expectedMediaTypes.length === 0 ||
        record.expectedMediaTypes.some(item => typeof item !== "string" || !MEDIA_TYPE.test(item)) ||
        new Set(record.expectedMediaTypes).size !== record.expectedMediaTypes.length) {
        issues.push({ code: "INVALID_LOTTERY_EVIDENCE_CAPTURE_MEDIA_TYPES", path: "expectedMediaTypes", message: "expectedMediaTypes must contain unique valid media types.", severity: "error" });
    }

    if (record.targetType === "draw_result") {
        if (record.captureKind !== "draw_result") issues.push({ code: "INVALID_DRAW_RESULT_CAPTURE_KIND", path: "captureKind", message: "Draw-result requests must declare captureKind draw_result.", severity: "error" });
        if (record.authority !== "secondary") issues.push({ code: "DRAW_RESULT_SOURCE_MUST_BE_SECONDARY", path: "authority", message: "The initial AZ24 result capture profile is secondary evidence only.", severity: "error" });
        if (record.sourceId !== "az24-xsmb" || record.publisherId !== "az24" || record.sourceUrl !== "https://az24.vn/xsmb-sxmb-xo-so-mien-bac.html") {
            issues.push({ code: "UNAPPROVED_DRAW_RESULT_SOURCE", path: "sourceUrl", message: "The initial draw-result capture profile is restricted to the declared AZ24 XSMB page.", severity: "error" });
        }
        if (record.lotteryTypeId !== "xsmb") issues.push({ code: "INVALID_DRAW_RESULT_LOTTERY_TYPE", path: "lotteryTypeId", message: "The initial draw-result capture profile supports XSMB only.", severity: "error" });
        if (!isCalendarDate(record.drawDate)) issues.push({ code: "INVALID_DRAW_RESULT_DATE", path: "drawDate", message: "drawDate must be a real local calendar date in YYYY-MM-DD form.", severity: "error" });
        if (typeof record.parserId !== "string" || !ID.test(record.parserId) || record.parserId !== AZ24_XSMB_PARSER_ID) {
            issues.push({ code: "INVALID_DRAW_RESULT_PARSER_ID", path: "parserId", message: "parserId must identify the approved AZ24 XSMB HTML parser.", severity: "error" });
        }
        if (typeof record.parserVersion !== "string" || !ID.test(record.parserVersion) || record.parserVersion !== AZ24_XSMB_PARSER_VERSION) {
            issues.push({ code: "INVALID_DRAW_RESULT_PARSER_VERSION", path: "parserVersion", message: "parserVersion must be a stable parser version identifier.", severity: "error" });
        }
        if (!Array.isArray(record.expectedMediaTypes) || record.expectedMediaTypes.length !== 1 || record.expectedMediaTypes[0] !== "text/html") {
            issues.push({ code: "DRAW_RESULT_MEDIA_TYPE_MUST_BE_HTML", path: "expectedMediaTypes", message: "The AZ24 XSMB result capture profile authorizes text/html only.", severity: "error" });
        }
        if (typeof record.drawDate === "string" && record.targetId !== "xsmb-" + record.drawDate) {
            issues.push({ code: "DRAW_RESULT_TARGET_ID_MISMATCH", path: "targetId", message: "targetId must equal xsmb- followed by drawDate.", severity: "error" });
        }
    } else if (record.captureKind !== undefined || record.lotteryTypeId !== undefined ||
        record.drawDate !== undefined || record.parserId !== undefined || record.parserVersion !== undefined) {
        issues.push({ code: "UNEXPECTED_DRAW_RESULT_CAPTURE_CONTEXT", path: "captureKind", message: "Draw-result metadata is allowed only when targetType is draw_result.", severity: "error" });
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotteryEvidenceCaptureRequest);
}

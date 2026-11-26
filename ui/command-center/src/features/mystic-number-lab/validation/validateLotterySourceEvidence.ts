import type { LotterySourceEvidenceRecord } from "../contracts/LotterySourceEvidenceContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const HASH = /^sha256:[a-f0-9]{64}$/;
const LOCAL_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isLocalDate(value: unknown): value is string {
    if (typeof value !== "string" || !LOCAL_DATE.test(value)) return false;
    const date = new Date(value + "T00:00:00.000Z");
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isOffsetTimestamp(value: unknown): value is string {
    if (typeof value !== "string") return false;
    const match = /^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(Z|[+-](?:0\d|1[0-4]):[0-5]\d)$/.exec(value);
    if (!match || !isLocalDate(match[1])) return false;
    if (match[2].startsWith("+14:") || match[2].startsWith("-14:")) {
        if (!match[2].endsWith(":00")) return false;
    }
    return !Number.isNaN(Date.parse(value));
}
export function validateLotterySourceEvidence(value: unknown): ValidationResult<LotterySourceEvidenceRecord> {
    const issues: ValidationIssue[] = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{
            code: "LOTTERY_SOURCE_EVIDENCE_NOT_OBJECT",
            path: "$",
            message: "Lottery source evidence must be an object.",
            severity: "error"
        }]);
    }

    const record = value as Record<string, unknown>;
    if (record.schemaVersion !== 1) {
        issues.push({
            code: "UNSUPPORTED_LOTTERY_SOURCE_EVIDENCE_SCHEMA",
            path: "schemaVersion",
            message: "Only lottery source evidence schema version 1 is supported.",
            severity: "error"
        });
    }

    for (const field of ["sourceId", "sourceRecordId", "sourceVersion", "publisherId"] as const) {
        if (typeof record[field] !== "string" || !ID.test(record[field] as string)) {
            issues.push({
                code: "INVALID_LOTTERY_SOURCE_EVIDENCE_ID",
                path: field,
                message: field + " must be a valid identifier.",
                severity: "error"
            });
        }
    }

    if (!["regulator", "official_issuer", "official_regional_council", "secondary"].includes(String(record.authority))) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_AUTHORITY",
            path: "authority",
            message: "authority must identify a regulator, official issuer, official regional council or secondary source.",
            severity: "error"
        });
    }

    if (typeof record.title !== "string" || !record.title.trim()) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_TITLE",
            path: "title",
            message: "Source title must be a non-empty string.",
            severity: "error"
        });
    }

    try {
        const url = new URL(String(record.sourceUrl));
        if (typeof record.sourceUrl !== "string" || url.protocol !== "https:" || !url.hostname ||
            url.username || url.password) throw new Error("Invalid URL");
    } catch {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_URL",
            path: "sourceUrl",
            message: "sourceUrl must be a valid HTTPS URL without embedded credentials.",
            severity: "error"
        });
    }

    if (typeof record.contentHash !== "string" || !HASH.test(record.contentHash)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_CONTENT_HASH",
            path: "contentHash",
            message: "contentHash must use sha256 followed by exactly 64 lowercase hexadecimal characters.",
            severity: "error"
        });
    }

    if (!isOffsetTimestamp(record.retrievedAt)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_RETRIEVED_AT",
            path: "retrievedAt",
            message: "retrievedAt must be an ISO timestamp with an explicit timezone or UTC Z.",
            severity: "error"
        });
    }
    if (record.publishedAt !== undefined && !isOffsetTimestamp(record.publishedAt)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_PUBLISHED_AT",
            path: "publishedAt",
            message: "publishedAt must be an ISO timestamp with an explicit timezone or UTC Z when provided.",
            severity: "error"
        });
    }

    if (record.effectiveFrom !== undefined && !isLocalDate(record.effectiveFrom)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_EFFECTIVE_FROM",
            path: "effectiveFrom",
            message: "effectiveFrom must be a real local date in YYYY-MM-DD form.",
            severity: "error"
        });
    }
    if (record.effectiveTo !== undefined && !isLocalDate(record.effectiveTo)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_EFFECTIVE_TO",
            path: "effectiveTo",
            message: "effectiveTo must be a real local date in YYYY-MM-DD form.",
            severity: "error"
        });
    }
    if (isLocalDate(record.effectiveFrom) && isLocalDate(record.effectiveTo) &&
        record.effectiveTo < record.effectiveFrom) {
        issues.push({
            code: "LOTTERY_SOURCE_EFFECTIVE_RANGE_INVALID",
            path: "effectiveTo",
            message: "effectiveTo must not be earlier than effectiveFrom.",
            severity: "error"
        });
    }

    if (typeof record.mediaType !== "string" || !/^[\w.+-]+\/[\w.+-]+$/.test(record.mediaType)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_MEDIA_TYPE",
            path: "mediaType",
            message: "mediaType must be a valid type/subtype value.",
            severity: "error"
        });
    }
    if (typeof record.language !== "string" || !/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(record.language)) {
        issues.push({
            code: "INVALID_LOTTERY_SOURCE_LANGUAGE",
            path: "language",
            message: "language must be a language code such as vi or vi-VN.",
            severity: "error"
        });
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotterySourceEvidenceRecord);
}

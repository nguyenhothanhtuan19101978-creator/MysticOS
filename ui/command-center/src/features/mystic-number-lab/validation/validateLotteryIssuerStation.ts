import type {
    LotteryCatalogueEvidenceReference,
    LotteryIssuerCatalogueEntry,
    LotteryStationCatalogueEntry
} from "../contracts/LotteryIssuerStationContracts";
import type { VietnameseLotteryRegion } from "../contracts/RegionalLotteryContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const REGIONS: readonly VietnameseLotteryRegion[] = ["north", "central", "south"];

function isDate(value: unknown): value is string {
    if (typeof value !== "string" || !DATE.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateEvidence(value: unknown, path: string, issues: ValidationIssue[]): void {
    if (!Array.isArray(value) || value.length === 0) {
        issues.push({ code: "LOTTERY_CATALOGUE_EVIDENCE_REQUIRED", path, message: "At least one source evidence reference is required.", severity: "error" });
        return;
    }
    const seen = new Set<string>();
    value.forEach((item, index) => {
        const itemPath = path + "[" + index + "]";
        if (!item || typeof item !== "object" || Array.isArray(item)) {
            issues.push({ code: "INVALID_LOTTERY_CATALOGUE_EVIDENCE", path: itemPath, message: "Evidence reference must be an object.", severity: "error" });
            return;
        }
        const ref = item as Record<string, unknown>;
        for (const field of ["sourceId", "sourceRecordId"] as const) {
            if (typeof ref[field] !== "string" || !ID.test(ref[field] as string)) {
                issues.push({ code: "INVALID_LOTTERY_CATALOGUE_EVIDENCE_FIELD", path: itemPath + "." + field, message: field + " must be a valid identifier.", severity: "error" });
            }
        }
        if (typeof ref.contentHash !== "string" || !/^sha256:[a-f0-9]{64}$/.test(ref.contentHash)) {
            issues.push({ code: "INVALID_LOTTERY_CATALOGUE_EVIDENCE_HASH", path: itemPath + ".contentHash", message: "contentHash must be a SHA-256 evidence hash.", severity: "error" });
        }
        const key = String(ref.sourceId) + "::" + String(ref.sourceRecordId);
        if (seen.has(key)) issues.push({ code: "DUPLICATE_LOTTERY_CATALOGUE_EVIDENCE", path: itemPath, message: "Evidence references must be unique within an entry.", severity: "error" });
        seen.add(key);
    });
}

function validateCommon(record: Record<string, unknown>, issues: ValidationIssue[]): void {
    if (record.schemaVersion !== 1) issues.push({ code: "UNSUPPORTED_LOTTERY_CATALOGUE_SCHEMA", path: "schemaVersion", message: "Only issuer/station catalogue schema version 1 is supported.", severity: "error" });
    if (!isDate(record.effectiveFrom)) issues.push({ code: "INVALID_LOTTERY_CATALOGUE_EFFECTIVE_FROM", path: "effectiveFrom", message: "effectiveFrom must be a real YYYY-MM-DD local date.", severity: "error" });
    if (record.effectiveTo !== undefined && !isDate(record.effectiveTo)) issues.push({ code: "INVALID_LOTTERY_CATALOGUE_EFFECTIVE_TO", path: "effectiveTo", message: "effectiveTo must be a real YYYY-MM-DD local date.", severity: "error" });
    if (isDate(record.effectiveFrom) && isDate(record.effectiveTo) && record.effectiveTo < record.effectiveFrom) {
        issues.push({ code: "LOTTERY_CATALOGUE_EFFECTIVE_RANGE_INVALID", path: "effectiveTo", message: "effectiveTo must not be earlier than effectiveFrom.", severity: "error" });
    }
    for (const field of ["legalName", "displayName"] as const) {
        if (typeof record[field] !== "string" || !record[field].trim()) issues.push({ code: "INVALID_LOTTERY_CATALOGUE_NAME", path: field, message: field + " must be a non-empty string.", severity: "error" });
    }
    validateEvidence(record.evidence, "evidence", issues);
}

export function validateLotteryIssuerCatalogueEntry(value: unknown): ValidationResult<LotteryIssuerCatalogueEntry> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return validationFailure([{ code: "LOTTERY_ISSUER_NOT_OBJECT", path: "$", message: "Issuer catalogue entry must be an object.", severity: "error" }]);
    const record = value as Record<string, unknown>;
    const issues: ValidationIssue[] = [];
    validateCommon(record, issues);
    if (typeof record.issuerId !== "string" || !ID.test(record.issuerId)) issues.push({ code: "INVALID_LOTTERY_ISSUER_ID", path: "issuerId", message: "issuerId must be a valid stable identifier.", severity: "error" });
    if (!Array.isArray(record.regions) || record.regions.length === 0 ||
        record.regions.some(region => !REGIONS.includes(region as VietnameseLotteryRegion)) ||
        new Set(record.regions).size !== record.regions.length) {
        issues.push({ code: "INVALID_LOTTERY_ISSUER_REGIONS", path: "regions", message: "regions must contain unique supported regions.", severity: "error" });
    }
    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotteryIssuerCatalogueEntry);
}

export function validateLotteryStationCatalogueEntry(value: unknown): ValidationResult<LotteryStationCatalogueEntry> {
    if (!value || typeof value !== "object" || Array.isArray(value)) return validationFailure([{ code: "LOTTERY_STATION_NOT_OBJECT", path: "$", message: "Station catalogue entry must be an object.", severity: "error" }]);
    const record = value as Record<string, unknown>;
    const issues: ValidationIssue[] = [];
    validateCommon(record, issues);
    for (const field of ["stationId", "issuerId"] as const) {
        if (typeof record[field] !== "string" || !ID.test(record[field] as string)) issues.push({ code: "INVALID_LOTTERY_STATION_IDENTITY", path: field, message: field + " must be a valid stable identifier.", severity: "error" });
    }
    if (!REGIONS.includes(record.regionId as VietnameseLotteryRegion)) issues.push({ code: "INVALID_LOTTERY_STATION_REGION", path: "regionId", message: "regionId must be north, central or south.", severity: "error" });
    if (record.timeZone !== "Asia/Ho_Chi_Minh") issues.push({ code: "INVALID_LOTTERY_STATION_TIME_ZONE", path: "timeZone", message: "Vietnamese lottery stations must use Asia/Ho_Chi_Minh.", severity: "error" });
    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotteryStationCatalogueEntry);
}

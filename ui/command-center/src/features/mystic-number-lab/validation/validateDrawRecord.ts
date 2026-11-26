import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;
function validTimestamp(value: unknown): value is string {
    return typeof value === "string" && ISO_WITH_ZONE.test(value) && Number.isFinite(Date.parse(value));
}

export function validateDrawRecord(value: unknown, definition: LotteryDefinition): ValidationResult<DrawRecord> {
    const issues: ValidationIssue[] = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{ code: "DRAW_NOT_OBJECT", path: "$", message: "Draw record must be an object.", severity: "error" }]);
    }
    const v = value as Record<string, unknown>;
    if (v.schemaVersion !== 1) issues.push({ code: "UNSUPPORTED_SCHEMA_VERSION", path: "schemaVersion", message: "Only schema version 1 is supported.", severity: "error" });
    for (const [field, expected] of [["lotteryTypeId", definition.lotteryTypeId], ["regionId", definition.regionId], ["definitionVersion", definition.version]] as const) {
        if (v[field] !== expected) issues.push({ code: "DEFINITION_IDENTITY_MISMATCH", path: field, message: field + " does not match the selected lottery definition.", severity: "error" });
    }
    for (const field of ["drawId", "lotteryTypeId", "regionId", "definitionVersion"] as const) {
        if (typeof v[field] !== "string" || !(v[field] as string).trim()) issues.push({ code: "REQUIRED_STRING", path: field, message: field + " is required.", severity: "error" });
    }
    if (!validTimestamp(v.drawAt)) issues.push({ code: "INVALID_DRAW_TIMESTAMP", path: "drawAt", message: "drawAt must be ISO-8601 with an explicit timezone offset or Z.", severity: "error" });
    if (!validTimestamp(v.importedAt)) issues.push({ code: "INVALID_IMPORT_TIMESTAMP", path: "importedAt", message: "importedAt must be ISO-8601 with an explicit timezone offset or Z.", severity: "error" });
    if (!Array.isArray(v.numbers) || v.numbers.length !== definition.numberCount) {
        issues.push({ code: "INVALID_NUMBER_COUNT", path: "numbers", message: "Draw must contain exactly " + definition.numberCount + " numbers.", severity: "error" });
    } else {
        const seen = new Set<number>();
        v.numbers.forEach((n, index) => {
            if (!Number.isSafeInteger(n)) issues.push({ code: "INVALID_DRAW_NUMBER", path: "numbers[" + index + "]", message: "Draw values must be safe integers.", severity: "error" });
            else {
                if ((n as number) < definition.minNumber || (n as number) > definition.maxNumber) issues.push({ code: "NUMBER_OUT_OF_RANGE", path: "numbers[" + index + "]", message: "Draw value is outside the selected definition range.", severity: "error" });
                if (!definition.allowDuplicates && seen.has(n as number)) issues.push({ code: "DUPLICATE_NUMBER", path: "numbers[" + index + "]", message: "Duplicate values are forbidden by this definition.", severity: "error" });
                seen.add(n as number);
            }
        });
    }
    if (!v.source || typeof v.source !== "object" || Array.isArray(v.source)) {
        issues.push({ code: "MISSING_PROVENANCE", path: "source", message: "Source provenance is required.", severity: "error" });
    } else {
        const source = v.source as Record<string, unknown>;
        for (const field of ["sourceId", "sourceRecordId", "sourceHash"] as const) {
            if (typeof source[field] !== "string" || !(source[field] as string).trim()) issues.push({ code: "MISSING_PROVENANCE", path: "source." + field, message: field + " is required.", severity: "error" });
        }
    }
    if (!["pending", "validated", "rejected"].includes(String(v.status))) issues.push({ code: "INVALID_DRAW_STATUS", path: "status", message: "Unsupported draw validation status.", severity: "error" });
    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as DrawRecord);
}

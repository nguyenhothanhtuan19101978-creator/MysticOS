import type { LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const VERSION = /^[0-9]+\.[0-9]+\.[0-9]+(?:[-+][0-9A-Za-z.-]+)?$/;
const zones = typeof Intl !== "undefined" && "supportedValuesOf" in Intl
    ? new Set(Intl.supportedValuesOf("timeZone"))
    : undefined;

export function validateLotteryDefinition(value: unknown): ValidationResult<LotteryDefinition> {
    const issues: ValidationIssue[] = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{ code: "DEFINITION_NOT_OBJECT", path: "$", message: "Lottery definition must be an object.", severity: "error" }]);
    }
    const v = value as Record<string, unknown>;
    const requiredStrings = ["lotteryTypeId", "regionId", "version", "displayName"] as const;
    for (const key of requiredStrings) {
        if (typeof v[key] !== "string" || !v[key].trim()) issues.push({ code: "REQUIRED_STRING", path: key, message: key + " is required.", severity: "error" });
    }
    for (const key of ["lotteryTypeId", "regionId"] as const) {
        if (typeof v[key] === "string" && !ID.test(v[key] as string)) issues.push({ code: "INVALID_IDENTIFIER", path: key, message: "Identifier contains unsupported characters.", severity: "error" });
    }
    if (typeof v.version === "string" && !VERSION.test(v.version)) issues.push({ code: "INVALID_VERSION", path: "version", message: "Version must use semantic version notation.", severity: "error" });
    if (v.schemaVersion !== 1) issues.push({ code: "UNSUPPORTED_SCHEMA_VERSION", path: "schemaVersion", message: "Only schema version 1 is supported.", severity: "error" });
    if (!Number.isSafeInteger(v.numberCount) || (v.numberCount as number) < 1) issues.push({ code: "INVALID_NUMBER_COUNT", path: "numberCount", message: "numberCount must be a positive safe integer.", severity: "error" });
    if (!Number.isSafeInteger(v.minNumber) || !Number.isSafeInteger(v.maxNumber) || (v.minNumber as number) > (v.maxNumber as number)) issues.push({ code: "INVALID_NUMBER_RANGE", path: "minNumber", message: "Number bounds must be safe integers with minNumber <= maxNumber.", severity: "error" });
    if (typeof v.allowDuplicates !== "boolean") issues.push({ code: "INVALID_DUPLICATE_POLICY", path: "allowDuplicates", message: "allowDuplicates must be boolean.", severity: "error" });
    if (typeof v.orderMatters !== "boolean") issues.push({ code: "INVALID_ORDER_POLICY", path: "orderMatters", message: "orderMatters must be boolean.", severity: "error" });
    if (v.timeZone !== undefined) {
        if (typeof v.timeZone !== "string" || !v.timeZone.trim()) issues.push({ code: "INVALID_TIME_ZONE", path: "timeZone", message: "timeZone must be a valid IANA timezone.", severity: "error" });
        else {
            try { new Intl.DateTimeFormat("en-US", { timeZone: v.timeZone }); }
            catch { issues.push({ code: "INVALID_TIME_ZONE", path: "timeZone", message: "timeZone must be a valid IANA timezone.", severity: "error" }); }
            if (zones && !zones.has(v.timeZone)) issues.push({ code: "INVALID_TIME_ZONE", path: "timeZone", message: "timeZone must be a supported IANA timezone.", severity: "error" });
        }
    }
    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as LotteryDefinition);
}

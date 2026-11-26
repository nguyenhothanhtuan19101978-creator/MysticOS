import type { LotteryDefinition, ResearchRequest } from "../contracts/MysticNumberLabContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;
const MODES = ["descriptive", "inferential", "bayesian", "simulation", "validation", "full_daily"];

export function validateResearchRequest(value: unknown, definitions: readonly LotteryDefinition[]): ValidationResult<ResearchRequest> {
    const issues: ValidationIssue[] = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) return validationFailure([{ code: "REQUEST_NOT_OBJECT", path: "$", message: "Research request must be an object.", severity: "error" }]);
    const v = value as Record<string, unknown>;
    if (v.schemaVersion !== 1) issues.push({ code: "UNSUPPORTED_SCHEMA_VERSION", path: "schemaVersion", message: "Only schema version 1 is supported.", severity: "error" });
    for (const key of ["requestId", "lotteryTypeId", "regionId", "definitionVersion", "datasetVersion", "validationPolicyVersion"] as const) {
        if (typeof v[key] !== "string" || !(v[key] as string).trim()) issues.push({ code: "REQUIRED_STRING", path: key, message: key + " is required.", severity: "error" });
    }
    const match = definitions.filter(d => d.lotteryTypeId === v.lotteryTypeId && d.regionId === v.regionId && d.version === v.definitionVersion);
    if (match.length !== 1) issues.push({ code: "UNKNOWN_OR_AMBIGUOUS_DEFINITION", path: "definitionVersion", message: "Request must resolve to exactly one registered lottery/region/version definition.", severity: "error" });
    for (const key of ["analysisAsOf"] as const) {
        if (typeof v[key] !== "string" || !ISO_WITH_ZONE.test(v[key] as string) || !Number.isFinite(Date.parse(v[key] as string))) issues.push({ code: "INVALID_TIMESTAMP", path: key, message: key + " must be ISO-8601 with an explicit timezone.", severity: "error" });
    }
    if (!Array.isArray(v.methodIds) || v.methodIds.length === 0 || !v.methodIds.every(x => typeof x === "string" && x.trim())) issues.push({ code: "INVALID_METHOD_IDS", path: "methodIds", message: "At least one non-empty method ID is required.", severity: "error" });
    if (!MODES.includes(String(v.researchMode))) issues.push({ code: "INVALID_RESEARCH_MODE", path: "researchMode", message: "Unsupported research mode.", severity: "error" });
    if (!v.dateRange || typeof v.dateRange !== "object" || Array.isArray(v.dateRange)) issues.push({ code: "INVALID_DATE_RANGE", path: "dateRange", message: "dateRange must contain from and to timestamps.", severity: "error" });
    else {
        const range = v.dateRange as Record<string, unknown>;
        const valid = (x: unknown): x is string => typeof x === "string" && ISO_WITH_ZONE.test(x) && Number.isFinite(Date.parse(x));
        if (!valid(range.from) || !valid(range.to) || Date.parse(range.from) > Date.parse(range.to)) issues.push({ code: "INVALID_DATE_RANGE", path: "dateRange", message: "Date range must have valid zoned timestamps with from <= to.", severity: "error" });
        if (valid(range.to) && valid(v.analysisAsOf) && Date.parse(range.to) > Date.parse(v.analysisAsOf as string)) issues.push({ code: "FUTURE_DATA_AFTER_AS_OF", path: "dateRange.to", message: "Research date range cannot extend beyond analysisAsOf.", severity: "error" });
    }
    if (v.randomSeed !== undefined && !Number.isSafeInteger(v.randomSeed)) issues.push({ code: "INVALID_RANDOM_SEED", path: "randomSeed", message: "randomSeed must be a safe integer.", severity: "error" });
    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as ResearchRequest);
}

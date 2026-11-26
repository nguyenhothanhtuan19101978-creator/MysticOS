import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/;
const LOCAL_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidLocalDate(value: unknown): value is string {
    if (typeof value !== "string" || !LOCAL_DATE.test(value)) return false;
    const parsed = new Date(value + "T00:00:00.000Z");
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isValidTimestamp(value: unknown): value is string {
    return typeof value === "string" && ISO_WITH_ZONE.test(value) && Number.isFinite(Date.parse(value));
}

export function validateRegionalLotteryDraw(
    value: unknown,
    definition: RegionalLotteryDefinition
): ValidationResult<RegionalLotteryDraw> {
    const issues: ValidationIssue[] = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{ code: "REGIONAL_DRAW_NOT_OBJECT", path: "$", message: "Regional draw must be an object.", severity: "error" }]);
    }

    const draw = value as Record<string, unknown>;
    if (draw.schemaVersion !== 1) {
        issues.push({ code: "UNSUPPORTED_REGIONAL_DRAW_SCHEMA", path: "schemaVersion", message: "Only regional draw schema version 1 is supported.", severity: "error" });
    }

    for (const [field, expected] of [
        ["lotteryTypeId", definition.lotteryTypeId],
        ["issuerId", definition.issuerId],
        ["issuanceId", definition.issuanceId],
        ["regionId", definition.regionId],
        ["definitionVersion", definition.version]
    ] as const) {
        if (draw[field] !== expected) {
            issues.push({ code: "REGIONAL_DRAW_DEFINITION_MISMATCH", path: field, message: field + " does not match the selected definition.", severity: "error" });
        }
    }

    for (const field of ["drawId", "lotteryTypeId", "definitionVersion"] as const) {
        if (typeof draw[field] !== "string" || !ID.test(draw[field] as string)) {
            issues.push({ code: "INVALID_REGIONAL_DRAW_ID", path: field, message: field + " must be a valid identifier.", severity: "error" });
        }
    }

    if (!isValidLocalDate(draw.drawDate)) {
        issues.push({ code: "INVALID_REGIONAL_DRAW_DATE", path: "drawDate", message: "drawDate must be a real local date in YYYY-MM-DD form.", severity: "error" });
    } else if (draw.drawDate < definition.effectiveFrom ||
        (definition.effectiveTo !== undefined && draw.drawDate > definition.effectiveTo)) {
        issues.push({ code: "REGIONAL_DRAW_OUTSIDE_DEFINITION_EFFECTIVE_RANGE", path: "drawDate", message: "drawDate is outside the selected definition's effective date range.", severity: "error" });
    }

    if (definition.stationPolicy === "multiple" &&
        (typeof draw.stationId !== "string" || !ID.test(draw.stationId))) {
        issues.push({ code: "MISSING_STATION_ID", path: "stationId", message: "A valid stationId is required for multi-station draws.", severity: "error" });
    }
    if (draw.stationId !== undefined &&
        (typeof draw.stationId !== "string" || !ID.test(draw.stationId))) {
        issues.push({ code: "INVALID_STATION_ID", path: "stationId", message: "stationId must be a valid identifier.", severity: "error" });
    }

    if (!Array.isArray(draw.results)) {
        issues.push({ code: "INVALID_PRIZE_RESULTS", path: "results", message: "results must be an array.", severity: "error" });
    } else {
        const tiers = new Map(definition.prizeTiers.map(tier => [tier.tierId, tier]));
        const seenResultIds = new Set<string>();
        const ordinals = new Map<string, Set<number>>();
        for (const [index, item] of draw.results.entries()) {
            const path = "results[" + index + "]";
            if (!item || typeof item !== "object" || Array.isArray(item)) {
                issues.push({ code: "INVALID_PRIZE_RESULT", path, message: "Prize result must be an object.", severity: "error" });
                continue;
            }
            const result = item as Record<string, unknown>;
            if (typeof result.resultId !== "string" || !ID.test(result.resultId) || seenResultIds.has(result.resultId)) {
                issues.push({ code: "INVALID_PRIZE_RESULT_ID", path: path + ".resultId", message: "resultId must be valid and unique within the draw.", severity: "error" });
            } else {
                seenResultIds.add(result.resultId);
            }
            const tier = typeof result.tierId === "string" ? tiers.get(result.tierId) : undefined;
            if (!tier) {
                issues.push({ code: "UNKNOWN_PRIZE_TIER", path: path + ".tierId", message: "tierId is not defined by the selected lottery definition.", severity: "error" });
            }
            if (typeof result.ordinal !== "number" || !Number.isSafeInteger(result.ordinal) || result.ordinal < 1 ||
                (tier !== undefined && result.ordinal > tier.resultCount)) {
                issues.push({ code: "INVALID_PRIZE_ORDINAL", path: path + ".ordinal", message: "ordinal must be a one-based position within the prize tier.", severity: "error" });
            } else if (tier) {
                const used = ordinals.get(tier.tierId) ?? new Set<number>();
                if (used.has(result.ordinal)) {
                    issues.push({ code: "DUPLICATE_PRIZE_ORDINAL", path: path + ".ordinal", message: "A prize tier cannot contain duplicate ordinals.", severity: "error" });
                }
                used.add(result.ordinal);
                ordinals.set(tier.tierId, used);
            }
            if (typeof result.value !== "string" || !/^\d+$/.test(result.value)) {
                issues.push({ code: "INVALID_PRIZE_VALUE", path: path + ".value", message: "Prize value must be a non-empty digit string; leading zeroes must be preserved.", severity: "error" });
            } else if (tier && result.value.length !== tier.digitLength) {
                issues.push({ code: "PRIZE_VALUE_DIGIT_LENGTH_MISMATCH", path: path + ".value", message: tier.tierId + " requires exactly " + tier.digitLength + " digit(s), received " + result.value.length + ".", severity: "error" });
            }
        }

        for (const tier of definition.prizeTiers) {
            const actual = ordinals.get(tier.tierId)?.size ?? 0;
            if (actual !== tier.resultCount) {
                issues.push({ code: "PRIZE_TIER_CARDINALITY_MISMATCH", path: "results", message: tier.tierId + " requires " + tier.resultCount + " result(s), received " + actual + ".", severity: "error" });
            }
        }
    }

    if (!draw.source || typeof draw.source !== "object" || Array.isArray(draw.source)) {
        issues.push({ code: "MISSING_REGIONAL_DRAW_SOURCE", path: "source", message: "Source provenance is required.", severity: "error" });
    } else {
        const source = draw.source as Record<string, unknown>;
        for (const field of ["sourceId", "sourceRecordId", "sourceHash"] as const) {
            if (typeof source[field] !== "string" || !(source[field] as string).trim()) {
                issues.push({ code: "MISSING_REGIONAL_DRAW_SOURCE_FIELD", path: "source." + field, message: field + " is required.", severity: "error" });
            }
        }
    }

    if (!isValidTimestamp(draw.importedAt)) {
        issues.push({ code: "INVALID_REGIONAL_IMPORT_TIMESTAMP", path: "importedAt", message: "importedAt must be ISO-8601 with an explicit timezone.", severity: "error" });
    }
    if (!["pending", "validated", "rejected"].includes(String(draw.status))) {
        issues.push({ code: "INVALID_REGIONAL_DRAW_STATUS", path: "status", message: "Unsupported regional draw status.", severity: "error" });
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as RegionalLotteryDraw);
}

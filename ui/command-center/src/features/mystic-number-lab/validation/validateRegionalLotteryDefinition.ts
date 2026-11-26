import type { RegionalLotteryDefinition } from "../contracts/RegionalLotteryContracts";
import { validationFailure, validationSuccess, type ValidationIssue, type ValidationResult } from "./ValidationIssue";

const ID = /^[a-z0-9][a-z0-9._-]{0,99}$/i;

export function validateRegionalLotteryDefinition(value: unknown): ValidationResult<RegionalLotteryDefinition> {
    const issues: ValidationIssue[] = [];
    if (!value || typeof value !== "object" || Array.isArray(value)) {
        return validationFailure([{
            code: "REGIONAL_LOTTERY_DEFINITION_NOT_OBJECT",
            path: "$",
            message: "Regional lottery definition must be an object.",
            severity: "error"
        }]);
    }

    const definition = value as Record<string, unknown>;
    if (definition.schemaVersion !== 1) {
        issues.push({
            code: "UNSUPPORTED_REGIONAL_LOTTERY_DEFINITION_SCHEMA",
            path: "schemaVersion",
            message: "Only regional lottery definition schema version 1 is supported.",
            severity: "error"
        });
    }

    for (const field of ["lotteryTypeId", "issuerId", "issuanceId", "version"] as const) {
        if (typeof definition[field] !== "string" || !ID.test(definition[field] as string)) {
            issues.push({
                code: "INVALID_REGIONAL_LOTTERY_DEFINITION_ID",
                path: field,
                message: field + " must be a valid identifier.",
                severity: "error"
            });
        }
    }

    const isLocalDate = (input: unknown): input is string => {
        if (typeof input !== "string" || !/^\\d{4}-\\d{2}-\\d{2}$/.test(input)) return false;
        const parsed = new Date(input + "T00:00:00.000Z");
        return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === input;
    };
    if (!isLocalDate(definition.effectiveFrom)) {
        issues.push({
            code: "INVALID_REGIONAL_DEFINITION_EFFECTIVE_FROM",
            path: "effectiveFrom",
            message: "effectiveFrom must be a valid local date in YYYY-MM-DD form.",
            severity: "error"
        });
    }
    if (definition.effectiveTo !== undefined && !isLocalDate(definition.effectiveTo)) {
        issues.push({
            code: "INVALID_REGIONAL_DEFINITION_EFFECTIVE_TO",
            path: "effectiveTo",
            message: "effectiveTo must be a valid local date in YYYY-MM-DD form when provided.",
            severity: "error"
        });
    }
    if (isLocalDate(definition.effectiveFrom) && isLocalDate(definition.effectiveTo) &&
        definition.effectiveTo < definition.effectiveFrom) {
        issues.push({
            code: "REGIONAL_DEFINITION_EFFECTIVE_RANGE_INVALID",
            path: "effectiveTo",
            message: "effectiveTo must not be earlier than effectiveFrom.",
            severity: "error"
        });
    }

    const definitionSource = definition.definitionSource;
    if (!definitionSource || typeof definitionSource !== "object" || Array.isArray(definitionSource)) {
        issues.push({
            code: "MISSING_REGIONAL_DEFINITION_SOURCE",
            path: "definitionSource",
            message: "A source record and content hash are required for each regional definition.",
            severity: "error"
        });
    } else {
        const source = definitionSource as Record<string, unknown>;
        for (const field of ["sourceId", "sourceRecordId", "sourceHash"] as const) {
            if (typeof source[field] !== "string" || !String(source[field]).trim()) {
                issues.push({
                    code: "INVALID_REGIONAL_DEFINITION_SOURCE_FIELD",
                    path: "definitionSource." + field,
                    message: field + " must be a non-empty string.",
                    severity: "error"
                });
            }
        }
        if (source.sourceUrl !== undefined) {
            try {
                if (typeof source.sourceUrl !== "string" || new URL(source.sourceUrl).protocol !== "https:") {
                    throw new Error("Invalid source URL");
                }
            } catch {
                issues.push({
                    code: "INVALID_REGIONAL_DEFINITION_SOURCE_URL",
                    path: "definitionSource.sourceUrl",
                    message: "sourceUrl must be a valid HTTPS URL.",
                    severity: "error"
                });
            }
        }
    }


        if (typeof definition[field] !== "string" || !ID.test(definition[field] as string)) {
            issues.push({
                code: "INVALID_REGIONAL_LOTTERY_DEFINITION_ID",
                path: field,
                message: field + " must be a valid identifier.",
                severity: "error"
            });
        }
    }

    if (!["north", "central", "south"].includes(String(definition.regionId))) {
        issues.push({
            code: "INVALID_REGIONAL_LOTTERY_REGION",
            path: "regionId",
            message: "regionId must be north, central or south.",
            severity: "error"
        });
    }
    if (typeof definition.displayName !== "string" || !definition.displayName.trim()) {
        issues.push({
            code: "INVALID_REGIONAL_LOTTERY_DISPLAY_NAME",
            path: "displayName",
            message: "displayName must be a non-empty string.",
            severity: "error"
        });
    }
    if (definition.timeZone !== "Asia/Ho_Chi_Minh") {
        issues.push({
            code: "INVALID_REGIONAL_LOTTERY_TIME_ZONE",
            path: "timeZone",
            message: "Vietnamese regional lottery definitions must use Asia/Ho_Chi_Minh.",
            severity: "error"
        });
    }
    if (!["single", "multiple"].includes(String(definition.stationPolicy))) {
        issues.push({
            code: "INVALID_REGIONAL_LOTTERY_STATION_POLICY",
            path: "stationPolicy",
            message: "stationPolicy must be single or multiple.",
            severity: "error"
        });
    }

    if (!Array.isArray(definition.prizeTiers) || definition.prizeTiers.length === 0) {
        issues.push({
            code: "EMPTY_REGIONAL_LOTTERY_PRIZE_TIERS",
            path: "prizeTiers",
            message: "At least one prize tier must be defined.",
            severity: "error"
        });
    } else {
        const seenTierIds = new Set<string>();
        for (const [index, item] of definition.prizeTiers.entries()) {
            const path = "prizeTiers[" + index + "]";
            if (!item || typeof item !== "object" || Array.isArray(item)) {
                issues.push({
                    code: "INVALID_REGIONAL_LOTTERY_PRIZE_TIER",
                    path,
                    message: "Prize tier definition must be an object.",
                    severity: "error"
                });
                continue;
            }
            const tier = item as Record<string, unknown>;
            if (typeof tier.tierId !== "string" || !ID.test(tier.tierId) || seenTierIds.has(tier.tierId)) {
                issues.push({
                    code: "INVALID_OR_DUPLICATE_PRIZE_TIER_ID",
                    path: path + ".tierId",
                    message: "tierId must be a valid and unique identifier within the definition.",
                    severity: "error"
                });
            } else {
                seenTierIds.add(tier.tierId);
            }
            if (typeof tier.displayName !== "string" || !tier.displayName.trim()) {
                issues.push({
                    code: "INVALID_PRIZE_TIER_DISPLAY_NAME",
                    path: path + ".displayName",
                    message: "Prize tier displayName must be a non-empty string.",
                    severity: "error"
                });
            }
            if (typeof tier.digitLength !== "number" || !Number.isSafeInteger(tier.digitLength) || tier.digitLength < 1) {
                issues.push({
                    code: "INVALID_PRIZE_TIER_DIGIT_LENGTH",
                    path: path + ".digitLength",
                    message: "digitLength must be a positive safe integer.",
                    severity: "error"
                });
            }
            if (typeof tier.resultCount !== "number" || !Number.isSafeInteger(tier.resultCount) || tier.resultCount < 1) {
                issues.push({
                    code: "INVALID_PRIZE_TIER_RESULT_COUNT",
                    path: path + ".resultCount",
                    message: "resultCount must be a positive safe integer.",
                    severity: "error"
                });
            }
        }
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(value as RegionalLotteryDefinition);
}

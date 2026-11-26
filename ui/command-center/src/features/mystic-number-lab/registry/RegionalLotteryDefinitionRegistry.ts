import type {
    RegionalLotteryDefinition,
    VietnameseLotteryRegion
} from "../contracts/RegionalLotteryContracts";
import {
    validationFailure,
    validationSuccess,
    type ValidationIssue,
    type ValidationResult
} from "../validation/ValidationIssue";
import { validateRegionalLotteryDefinition } from "../validation/validateRegionalLotteryDefinition";

export interface RegionalLotteryDefinitionLookup {
    readonly lotteryTypeId: string;
    readonly issuerId: string;
    readonly issuanceId: string;
    readonly regionId: VietnameseLotteryRegion;
    readonly drawDate: string;
}

function definitionKey(definition: RegionalLotteryDefinition): string {
    return [
        definition.lotteryTypeId,
        definition.issuerId,
        definition.issuanceId,
        definition.regionId
    ].join("::");
}

function overlaps(left: RegionalLotteryDefinition, right: RegionalLotteryDefinition): boolean {
    const leftEnd = left.effectiveTo ?? "9999-12-31";
    const rightEnd = right.effectiveTo ?? "9999-12-31";
    return left.effectiveFrom <= rightEnd && right.effectiveFrom <= leftEnd;
}

/** Validates every definition and rejects overlapping effective periods for the same identity. */
export function validateRegionalLotteryDefinitionRegistry(
    definitions: unknown
): ValidationResult<readonly RegionalLotteryDefinition[]> {
    if (!Array.isArray(definitions)) {
        return validationFailure([{
            code: "REGIONAL_DEFINITION_REGISTRY_NOT_ARRAY",
            path: "$",
            message: "Regional definition registry must be an array.",
            severity: "error"
        }]);
    }

    const issues: ValidationIssue[] = [];
    const validDefinitions: RegionalLotteryDefinition[] = [];
    definitions.forEach((item, index) => {
        const result = validateRegionalLotteryDefinition(item);
        if (!result.valid) {
            result.issues.forEach(issue => issues.push({
                ...issue,
                path: "definitions[" + index + "]." + issue.path
            }));
        } else {
            validDefinitions.push(result.value);
        }
    });

    for ( (let i = 0; i < validDefinitions.length; i++) {
        for (let j = i + 1; j < validDefinitions.length; j++) {
            const left = validDefinitions[i];
            const right = validDefinitions[j];
            if (definitionKey(left) === definitionKey(right) && overlaps(left, right)) {
                issues.push({
                    code: "OVERLAPPING_REGIONAL_DEFINITION_EFFECTIVE_RANGES",
                    path: "definitions[" + j + "]",
                    message: "Definitions with the same lottery, issuer, issuance and region cannot have overlapping effective dates.",
                    severity: "error"
                });
            }
        }
    }

    if (issues.length) return validationFailure(issues);
    return validationSuccess(validDefinitions);
}

/** Resolves exactly one issuer/issuance/region definition for a local draw date. */
export function resolveRegionalLotteryDefinition(
    definitions: readonly RegionalLotteryDefinition[],
    lookup: RegionalLotteryDefinitionLookup
): ValidationResult<RegionalLotteryDefinition> {
    const registry = validateRegionalLotteryDefinitionRegistry(definitions);
    if (!registry.valid) return validationFailure(registry.issues);

    if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(lookup.drawDate) ||
        Number.isNaN(Date.parse(lookup.drawDate + "T00:00:00.000Z")) ||
        new Date(lookup.drawDate + "T00:00:00.000Z").toISOString().slice(0, 10) !== lookup.drawDate) {
        return validationFailure([{
            code: "INVALID_REGIONAL_DEFINITION_LOOKUP_DATE",
            path: "drawDate",
            message: "drawDate must be a real local date in YYYY-MM-DD form.",
            severity: "error"
        }]);
    }

    const matches = registry.value.filter(definition =>
        definition.lotteryTypeId === lookup.lotteryTypeId &&
        definition.issuerId === lookup.issuerId &&
        definition.issuanceId === lookup.issuanceId &&
        definition.regionId === lookup.regionId &&
        definition.effectiveFrom <= lookup.drawDate &&
        (definition.effectiveTo === undefined || lookup.drawDate <= definition.effectiveTo)
    );

    if (matches.length === 0) {
        return validationFailure([{
            code: "REGIONAL_LOTTERY_DEFINITION_NOT_FOUND",
            path: "$",
            message: "No regional lottery definition matches the issuer, issuance, region and draw date.",
            severity: "error"
        }]);
    }
    if (matches.length > 1) {
        return validationFailure([{
            code: "AMBIGUOUS_REGIONAL_LOTTERY_DEFINITION",
            path: "$",
            message: "More than one regional lottery definition matches the lookup.",
            severity: "error"
        }]);
    }
    return validationSuccess(matches[0]);
}

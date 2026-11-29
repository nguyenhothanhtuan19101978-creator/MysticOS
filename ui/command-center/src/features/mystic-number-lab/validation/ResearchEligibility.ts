import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import { validateDrawRecord } from "./validateDrawRecord";
import { validateLotteryDefinition } from "./validateLotteryDefinition";
import { validateRegionalLotteryDefinition } from "./validateRegionalLotteryDefinition";
import { validateRegionalLotteryDraw } from "./validateRegionalLotteryDraw";

export const P3_RESEARCH_VALIDATION_POLICY_VERSION = "p3-validated-only-v1" as const;

export interface GenericEligibilityScope {
    readonly domain: "generic";
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
}

export interface RegionalEligibilityScope {
    readonly domain: "regional";
    readonly lotteryTypeId: string;
    readonly issuerId: string;
    readonly issuanceId: string;
    readonly regionId: RegionalLotteryDefinition["regionId"];
    readonly definitionVersion: string;
    readonly stationId: string;
    readonly tierIds: readonly string[];
}

export type ResearchMeasurementScope = GenericEligibilityScope | RegionalEligibilityScope;

export type ResearchSymbolEncoding =
    | { readonly domain: "generic"; readonly kind: "integer-number"; readonly minimum: number; readonly maximum: number }
    | { readonly domain: "regional"; readonly kind: "exact-digit-string"; readonly preservesLeadingZeroes: true };

export type ResearchObservationOrdering =
    | { readonly domain: "generic"; readonly field: "drawAt"; readonly direction: "ascending"; readonly tieBreak: "none" }
    | { readonly domain: "regional"; readonly field: "drawDate"; readonly direction: "ascending"; readonly tieBreak: "none" };

export interface ResearchWindowBoundary {
    readonly unit: "eligible-draws";
    readonly startInclusive: number;
    readonly endExclusive: number;
}

export interface ResearchMethodIdentity {
    readonly methodId: string;
    readonly methodVersion: string;
}

export interface ResearchCompleteness {
    readonly suppliedDrawCount: number;
    readonly eligibleDrawCount: number;
    /** Calendar gaps are metadata only; they are never synthesized as failed draws. */
    readonly calendarDateGaps: readonly {
        readonly after: string;
        readonly before: string;
        readonly missingCalendarDays: number;
    }[];
    readonly limitations: readonly string[];
}

export interface GenericResearchDatasetIdentity {
    readonly datasetVersion: string;
    readonly lotteryTypeId: string;
    readonly regionId: string;
    readonly definitionVersion: string;
    readonly drawCount: number;
    readonly contentHash: string;
}

export interface RegionalResearchDatasetIdentity {
    readonly datasetVersion: string;
    readonly lotteryTypeId: string;
    readonly issuerId: string;
    readonly issuanceId: string;
    readonly regionId: RegionalLotteryDefinition["regionId"];
    readonly definitionVersion: string;
    readonly stationId: string;
    /** Canonically sorted explicit analysis tier scope. */
    readonly tierIds: readonly string[];
    readonly drawCount: number;
    /** Number of validated prize-result rows represented by the identity. */
    readonly resultCount: number;
    readonly contentHash: string;
}

export interface GenericResearchEligibilityResult {
    readonly eligibleDraws: readonly DrawRecord[];
    readonly scope: GenericEligibilityScope;
    readonly symbolEncoding: ResearchSymbolEncoding & { readonly domain: "generic" };
    readonly observationOrdering: ResearchObservationOrdering & { readonly domain: "generic" };
    readonly policyVersion: typeof P3_RESEARCH_VALIDATION_POLICY_VERSION;
    readonly datasetIdentity?: GenericResearchDatasetIdentity;
    readonly suppliedDrawCount: number;
    readonly eligibleDrawCount: number;
    readonly completeness: ResearchCompleteness;
}

export interface RegionalResearchEligibilityResult {
    readonly eligibleDraws: readonly RegionalLotteryDraw[];
    readonly scope: RegionalEligibilityScope;
    readonly symbolEncoding: ResearchSymbolEncoding & { readonly domain: "regional" };
    readonly observationOrdering: ResearchObservationOrdering & { readonly domain: "regional" };
    readonly policyVersion: typeof P3_RESEARCH_VALIDATION_POLICY_VERSION;
    readonly datasetIdentity?: RegionalResearchDatasetIdentity;
    readonly suppliedDrawCount: number;
    readonly eligibleDrawCount: number;
    readonly completeness: ResearchCompleteness;
}

interface GenericResearchEligibilityInput {
    readonly definition: LotteryDefinition;
    readonly draws: readonly DrawRecord[];
    readonly datasetIdentity?: GenericResearchDatasetIdentity;
}

interface RegionalResearchEligibilityInput {
    readonly definition: RegionalLotteryDefinition;
    readonly draws: readonly RegionalLotteryDraw[];
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    readonly datasetIdentity?: RegionalResearchDatasetIdentity;
}

function assertNonEmptyDraws(draws: readonly unknown[]): void {
    if (!Array.isArray(draws) || draws.length === 0) {
        throw new Error("Research eligibility requires at least one supplied draw.");
    }
}

function assertUniqueDrawIds(draws: readonly { readonly drawId: string }[]): void {
    const seen = new Set<string>();
    for (const draw of draws) {
        if (seen.has(draw.drawId)) throw new Error("Research eligibility rejects duplicate draw IDs.");
        seen.add(draw.drawId);
    }
}

function calendarDateGaps(dates: readonly string[]): ResearchCompleteness["calendarDateGaps"] {
    const gaps: { after: string; before: string; missingCalendarDays: number }[] = [];
    for (let index = 1; index < dates.length; index += 1) {
        const previous = dates[index - 1];
        const current = dates[index];
        const previousDay = Date.parse(previous + "T00:00:00.000Z");
        const currentDay = Date.parse(current + "T00:00:00.000Z");
        const difference = Math.round((currentDay - previousDay) / 86_400_000);
        if (difference > 1) {
            gaps.push({ after: previous, before: current, missingCalendarDays: difference - 1 });
        }
    }
    return gaps;
}

function assertDatasetIdentity(
    identity: GenericResearchDatasetIdentity | undefined,
    scope: GenericEligibilityScope,
    drawCount: number
): void {
    if (!identity) return;
    if (!identity.datasetVersion.trim() ||
        identity.lotteryTypeId !== scope.lotteryTypeId ||
        identity.regionId !== scope.regionId ||
        identity.definitionVersion !== scope.definitionVersion ||
        identity.drawCount !== drawCount ||
        !/^sha256:[a-f0-9]{64}$/i.test(identity.contentHash)) {
        throw new Error("Research dataset identity does not match the validated generic dataset scope, count or SHA-256 format.");
    }
}

function assertRegionalDatasetIdentity(
    identity: RegionalResearchDatasetIdentity | undefined,
    scope: RegionalEligibilityScope,
    drawCount: number,
    resultCount: number
): void {
    if (!identity) return;
    const identityTiers = Array.isArray(identity.tierIds) ? [...identity.tierIds].sort() : [];
    const scopeTiers = [...scope.tierIds].sort();
    if (!identity.datasetVersion.trim() ||
        identity.lotteryTypeId !== scope.lotteryTypeId ||
        identity.issuerId !== scope.issuerId ||
        identity.issuanceId !== scope.issuanceId ||
        identity.regionId !== scope.regionId ||
        identity.definitionVersion !== scope.definitionVersion ||
        identity.stationId !== scope.stationId ||
        identityTiers.length !== scopeTiers.length ||
        identityTiers.some((tierId, index) => tierId !== scopeTiers[index]) ||
        identity.drawCount !== drawCount ||
        !Number.isSafeInteger(identity.resultCount) || identity.resultCount !== resultCount ||
        !/^sha256:[a-f0-9]{64}$/i.test(identity.contentHash)) {
        throw new Error("Research dataset identity does not match the validated regional dataset scope, count or SHA-256 format.");
    }
}

/**
 * Fail-closed P3 eligibility gate for generic DrawRecord datasets.
 * Input order is retained and must already be strictly chronological.
 * This function never filters, sorts, or mutates caller-supplied records.
 */
export function validateGenericResearchEligibility(
    input: GenericResearchEligibilityInput
): GenericResearchEligibilityResult {
    assertNonEmptyDraws(input.draws);

    const definitionResult = validateLotteryDefinition(input.definition);
    if (!definitionResult.valid) {
        throw new Error("Research eligibility rejected an invalid generic lottery definition: " +
            definitionResult.issues.map(issue => issue.code).join(", "));
    }

    const scope: GenericEligibilityScope = {
        domain: "generic",
        lotteryTypeId: input.definition.lotteryTypeId,
        regionId: input.definition.regionId,
        definitionVersion: input.definition.version
    };

    const validated: DrawRecord[] = [];
    for (const [index, draw] of input.draws.entries()) {
        if (!draw || draw.status !== "validated") {
            throw new Error("Research eligibility requires every supplied generic draw to have validated status.");
        }
        const result = validateDrawRecord(draw, input.definition);
        if (!result.valid) {
            throw new Error("Research eligibility rejected malformed generic draw at index " + index + ": " +
                result.issues.map(issue => issue.code).join(", "));
        }
        validated.push(result.value);
    }

    assertUniqueDrawIds(validated);
    for (let index = 1; index < validated.length; index += 1) {
        if (Date.parse(validated[index].drawAt) <= Date.parse(validated[index - 1].drawAt)) {
            throw new Error("Research eligibility requires an explicit strictly ascending drawAt order; duplicate or ambiguous chronology is not allowed.");
        }
    }

    assertDatasetIdentity(input.datasetIdentity, scope, validated.length);
    const dates = validated.map(draw => draw.drawAt.slice(0, 10));
    const gaps = calendarDateGaps(dates);

    return {
        eligibleDraws: input.draws,
        scope,
        symbolEncoding: {
            domain: "generic",
            kind: "integer-number",
            minimum: input.definition.minNumber,
            maximum: input.definition.maxNumber
        },
        observationOrdering: {
            domain: "generic",
            field: "drawAt",
            direction: "ascending",
            tieBreak: "none"
        },
        policyVersion: P3_RESEARCH_VALIDATION_POLICY_VERSION,
        datasetIdentity: input.datasetIdentity,
        suppliedDrawCount: input.draws.length,
        eligibleDrawCount: validated.length,
        completeness: {
            suppliedDrawCount: input.draws.length,
            eligibleDrawCount: validated.length,
            calendarDateGaps: gaps,
            limitations: gaps.length
                ? ["Calendar-date gaps are reported as metadata; no missing or failed draws are inferred."]
                : ["Calendar gaps are not inferred from the supplied observation sequence."]
        }
    };
}

/**
 * Fail-closed P3 eligibility gate for regional draws. A single station and
 * explicit non-empty tier selection are mandatory; exact prize strings survive.
 */
export function validateRegionalResearchEligibility(
    input: RegionalResearchEligibilityInput
): RegionalResearchEligibilityResult {
    assertNonEmptyDraws(input.draws);

    const definitionResult = validateRegionalLotteryDefinition(input.definition);
    if (!definitionResult.valid) {
        throw new Error("Research eligibility rejected an invalid regional lottery definition: " +
            definitionResult.issues.map(issue => issue.code).join(", "));
    }
    if (typeof input.stationId !== "string" || !input.stationId.trim()) {
        throw new Error("Regional research eligibility requires an explicit station scope.");
    }
    if (!Array.isArray(input.tierIds) || input.tierIds.length === 0 ||
        input.tierIds.some(tierId => typeof tierId !== "string" || !tierId.trim())) {
        throw new Error("Regional research eligibility requires a non-empty explicit tier scope.");
    }
    if (new Set(input.tierIds).size !== input.tierIds.length) {
        throw new Error("Regional research eligibility rejects duplicate tier IDs in scope.");
    }
    const knownTiers = new Set(input.definition.prizeTiers.map(tier => tier.tierId));
    if (input.tierIds.some(tierId => !knownTiers.has(tierId))) {
        throw new Error("Regional research eligibility rejects unknown prize tier scope.");
    }

    const scope: RegionalEligibilityScope = {
        domain: "regional",
        lotteryTypeId: input.definition.lotteryTypeId,
        issuerId: input.definition.issuerId,
        issuanceId: input.definition.issuanceId,
        regionId: input.definition.regionId,
        definitionVersion: input.definition.version,
        stationId: input.stationId,
        tierIds: [...input.tierIds]
    };

    const validated: RegionalLotteryDraw[] = [];
    for (const [index, draw] of input.draws.entries()) {
        if (!draw || draw.status !== "validated") {
            throw new Error("Research eligibility requires every supplied regional draw to have validated status.");
        }
        const result = validateRegionalLotteryDraw(draw, input.definition);
        if (!result.valid) {
            throw new Error("Research eligibility rejected malformed regional draw at index " + index + ": " +
                result.issues.map(issue => issue.code).join(", "));
        }
        if (result.value.stationId !== input.stationId) {
            throw new Error("Regional research eligibility rejects draws outside the selected station scope.");
        }
        validated.push(result.value);
    }

    assertUniqueDrawIds(validated);
    for (let index = 1; index < validated.length; index += 1) {
        if (validated[index].drawDate <= validated[index - 1].drawDate) {
            throw new Error("Regional research eligibility requires an explicit strictly ascending drawDate order; duplicate or ambiguous chronology is not allowed.");
        }
    }

    const resultCount = validated.reduce((total, draw) => total + draw.results.length, 0);
    assertRegionalDatasetIdentity(input.datasetIdentity, scope, validated.length, resultCount);
    const dates = validated.map(draw => draw.drawDate);
    const gaps = calendarDateGaps(dates);

    return {
        eligibleDraws: input.draws,
        scope,
        symbolEncoding: {
            domain: "regional",
            kind: "exact-digit-string",
            preservesLeadingZeroes: true
        },
        observationOrdering: {
            domain: "regional",
            field: "drawDate",
            direction: "ascending",
            tieBreak: "none"
        },
        policyVersion: P3_RESEARCH_VALIDATION_POLICY_VERSION,
        datasetIdentity: input.datasetIdentity,
        suppliedDrawCount: input.draws.length,
        eligibleDrawCount: validated.length,
        completeness: {
            suppliedDrawCount: input.draws.length,
            eligibleDrawCount: validated.length,
            calendarDateGaps: gaps,
            limitations: gaps.length
                ? ["Calendar-date gaps are reported as metadata; no missing or failed draws are inferred."]
                : ["Calendar gaps are not inferred from the supplied observation sequence."]
        }
    };
}

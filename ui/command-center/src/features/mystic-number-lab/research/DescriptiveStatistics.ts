import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import { validateDrawRecord } from "../validation/validateDrawRecord";
import { validateRegionalLotteryDraw } from "../validation/validateRegionalLotteryDraw";

export interface GenericFrequencyMetric {
    readonly value: number;
    readonly drawPresenceCount: number;
    readonly occurrenceCount: number;
    readonly drawPresenceRate: number;
    readonly occurrenceRate: number;
}

export interface GenericFrequencyAnalysis {
    readonly methodId: "generic-frequency-v1";
    readonly eligibleDrawCount: number;
    readonly eligibleOccurrenceCount: number;
    readonly metrics: readonly GenericFrequencyMetric[];
}

export interface GenericFrequencyInput {
    readonly definition: LotteryDefinition;
    readonly draws: readonly DrawRecord[];
}

export interface RegionalFrequencyMetric {
    /** Exact projected last-two-digit value; leading zeroes are preserved. */
    readonly value: string;
    readonly drawPresenceCount: number;
    readonly resultOccurrenceCount: number;
    readonly drawPresenceRate: number;
    readonly resultOccurrenceRate: number;
}

export interface RegionalFrequencyAnalysis {
    readonly methodId: "regional-result-frequency-v1";
    readonly eligibleDrawCount: number;
    readonly eligibleResultCount: number;
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    readonly metrics: readonly RegionalFrequencyMetric[];
}

export interface RegionalFrequencyInput {
    readonly definition: RegionalLotteryDefinition;
    readonly draws: readonly RegionalLotteryDraw[];
    /** Required explicit station scope for multi-station definitions. */
    readonly stationId?: string;
    /** Required explicit prize-tier scope; cross-tier pooling is never implicit. */
    readonly tierIds: readonly string[];
}

function assertUniqueDrawIds<T extends { readonly drawId: string }>(draws: readonly T[]): void {
    const seen = new Set<string>();
    for (const draw of draws) {
        if (seen.has(draw.drawId)) {
            throw new Error("Duplicate drawId in analysis input: " + draw.drawId);
        }
        seen.add(draw.drawId);
    }
}

function assertGenericScope(draw: DrawRecord, definition: LotteryDefinition): void {
    if (draw.lotteryTypeId !== definition.lotteryTypeId ||
        draw.regionId !== definition.regionId ||
        draw.definitionVersion !== definition.version) {
        throw new Error("Draw scope or definition identity does not match the selected lottery definition.");
    }
}

function assertRegionalScope(draw: RegionalLotteryDraw, definition: RegionalLotteryDefinition): void {
    if (draw.lotteryTypeId !== definition.lotteryTypeId ||
        draw.issuerId !== definition.issuerId ||
        draw.issuanceId !== definition.issuanceId ||
        draw.regionId !== definition.regionId ||
        draw.definitionVersion !== definition.version) {
        throw new Error("Regional draw scope or definition identity (issuer, issuance, region, version) does not match the selected definition.");
    }
}

/**
 * Descriptive frequency for generic draws.
 *
 * A value contributes at most once to draw-presence count per draw, while every
 * position contributes to occurrence count. Rates use separate denominators:
 * eligible validated draws and eligible validated number positions.
 */
export function analyzeGenericFrequencies(input: GenericFrequencyInput): GenericFrequencyAnalysis {
    const { definition, draws } = input;
    if (!Array.isArray(draws)) throw new Error("Generic analysis draws must be an array.");

    for (const draw of draws) {
        assertGenericScope(draw, definition);
        const validation = validateDrawRecord(draw, definition);
        if (!validation.valid) {
            throw new Error("Invalid generic draw " + draw.drawId + ": " +
                validation.issues.map(issue => issue.code).join(", "));
        }
    }
    assertUniqueDrawIds(draws);

    const eligible = draws.filter(draw => draw.status === "validated");
    const occurrenceDenominator = eligible.reduce((sum, draw) => sum + draw.numbers.length, 0);
    const occurrences = new Map<number, number>();
    const presences = new Map<number, number>();

    for (const draw of eligible) {
        const seenInDraw = new Set<number>();
        for (const value of draw.numbers) {
            occurrences.set(value, (occurrences.get(value) ?? 0) + 1);
            seenInDraw.add(value);
        }
        for (const value of seenInDraw) {
            presences.set(value, (presences.get(value) ?? 0) + 1);
        }
    }

    const values = [...occurrences.keys()].sort((a, b) => a - b);
    const eligibleDrawCount = eligible.length;
    return {
        methodId: "generic-frequency-v1",
        eligibleDrawCount,
        eligibleOccurrenceCount: occurrenceDenominator,
        metrics: values.map(value => ({
            value,
            drawPresenceCount: presences.get(value) ?? 0,
            occurrenceCount: occurrences.get(value) ?? 0,
            drawPresenceRate: eligibleDrawCount === 0 ? 0 : (presences.get(value) ?? 0) / eligibleDrawCount,
            occurrenceRate: occurrenceDenominator === 0 ? 0 : (occurrences.get(value) ?? 0) / occurrenceDenominator
        }))
    };
}

/**
 * Descriptive frequency for regional prize-result rows projected to their last
 * two digits. Each result row is one occurrence; draw presence is deduplicated
 * within each draw. Issuer/issuance/region/definition are fixed by the supplied
 * definition, and station/tier must be selected explicitly.
 */
export function analyzeRegionalFrequencies(input: RegionalFrequencyInput): RegionalFrequencyAnalysis {
    const { definition, draws, stationId, tierIds } = input;
    if (!Array.isArray(draws)) throw new Error("Regional analysis draws must be an array.");
    if (!Array.isArray(tierIds) || tierIds.length === 0) {
        throw new Error("An explicit non-empty prize-tier scope is required.");
    }
    if (new Set(tierIds).size !== tierIds.length) {
        throw new Error("Prize-tier scope must not contain duplicate tier IDs.");
    }
    const knownTierIds = new Set(definition.prizeTiers.map(tier => tier.tierId));
    for (const tierId of tierIds) {
        if (!knownTierIds.has(tierId)) throw new Error("Unknown prize tier in analysis scope: " + tierId);
    }
    if (definition.stationPolicy === "multiple" && (!stationId || !stationId.trim())) {
        throw new Error("An explicit stationId is required for a multi-station regional definition.");
    }

    for (const draw of draws) {
        assertRegionalScope(draw, definition);
        const validation = validateRegionalLotteryDraw(draw, definition);
        if (!validation.valid) {
            throw new Error("Invalid regional draw " + draw.drawId + ": " +
                validation.issues.map(issue => issue.code).join(", "));
        }
    }
    assertUniqueDrawIds(draws);

    const eligible = draws.filter(draw =>
        draw.status === "validated" &&
        (stationId === undefined ? draw.stationId === undefined : draw.stationId === stationId)
    );

    const occurrences = new Map<string, number>();
    const presences = new Map<string, number>();
    let eligibleResultCount = 0;

    for (const draw of eligible) {
        const seenInDraw = new Set<string>();
        for (const result of draw.results) {
            if (!tierIds.includes(result.tierId)) continue;
            // Keep the published value as a string: never coerce and lose zeroes.
            const value = result.value.slice(-2);
            occurrences.set(value, (occurrences.get(value) ?? 0) + 1);
            seenInDraw.add(value);
            eligibleResultCount += 1;
        }
        for (const value of seenInDraw) {
            presences.set(value, (presences.get(value) ?? 0) + 1);
        }
    }

    const values = [...occurrences.keys()].sort((a, b) => a.localeCompare(b));
    const eligibleDrawCount = eligible.length;
    return {
        methodId: "regional-result-frequency-v1",
        eligibleDrawCount,
        eligibleResultCount,
        ...(stationId === undefined ? {} : { stationId }),
        tierIds: [...tierIds],
        metrics: values.map(value => ({
            value,
            drawPresenceCount: presences.get(value) ?? 0,
            resultOccurrenceCount: occurrences.get(value) ?? 0,
            drawPresenceRate: eligibleDrawCount === 0 ? 0 : (presences.get(value) ?? 0) / eligibleDrawCount,
            resultOccurrenceRate: eligibleResultCount === 0 ? 0 : (occurrences.get(value) ?? 0) / eligibleResultCount
        }))
    };
}

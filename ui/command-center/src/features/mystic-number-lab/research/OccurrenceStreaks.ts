import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import { validateDrawRecord } from "../validation/validateDrawRecord";
import { validateRegionalLotteryDraw } from "../validation/validateRegionalLotteryDraw";

export type OccurrenceStreakState = "present" | "absent";

export interface OccurrenceStreakRun {
    readonly state: OccurrenceStreakState;
    /** Zero-based index among validated observations in the selected stream. */
    readonly startIndex: number;
    /** Zero-based index among validated observations in the selected stream. */
    readonly endIndex: number;
    readonly length: number;
    /** Increments when a pending/rejected record interrupts the observation sequence. */
    readonly segmentIndex: number;
}

export interface GenericOccurrenceStreaks {
    readonly methodId: "generic-occurrence-streaks-v1";
    readonly observationUnit: "draw-index";
    readonly eligibleObservationCount: number;
    readonly runs: readonly OccurrenceStreakRun[];
    readonly longestPresenceStreak: number;
    readonly longestAbsenceStreak: number;
    /** Null when there is no eligible observation or the supplied sequence ends in an ineligible record. */
    readonly currentStreak: OccurrenceStreakRun | null;
}

export interface GenericOccurrenceStreaksInput {
    readonly definition: LotteryDefinition;
    readonly draws: readonly DrawRecord[];
    readonly value: number;
}

export interface RegionalOccurrenceStreaks {
    readonly methodId: "regional-occurrence-streaks-v1";
    readonly observationUnit: "draw-index";
    readonly eligibleObservationCount: number;
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    readonly runs: readonly OccurrenceStreakRun[];
    readonly longestPresenceStreak: number;
    readonly longestAbsenceStreak: number;
    readonly currentStreak: OccurrenceStreakRun | null;
}

export interface RegionalOccurrenceStreaksInput {
    readonly definition: RegionalLotteryDefinition;
    readonly draws: readonly RegionalLotteryDraw[];
    /** Required for multi-station definitions; no cross-station aggregation is implicit. */
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    /** Exact published prize-result string; leading zeroes are significant. */
    readonly value: string;
}

interface OrderedObservation {
    readonly present: boolean;
    readonly breakBefore: boolean;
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

function summarizeStreaks(observations: readonly OrderedObservation[]): {
    readonly runs: readonly OccurrenceStreakRun[];
    readonly longestPresenceStreak: number;
    readonly longestAbsenceStreak: number;
    readonly currentStreak: OccurrenceStreakRun | null;
} {
    const runs: OccurrenceStreakRun[] = [];
    let current: OccurrenceStreakRun | null = null;
    let segmentIndex = 0;
    let endedWithIneligibleRecord = false;

    const finishRun = (): void => {
        if (current) runs.push(current);
        current = null;
    };

    observations.forEach((observation, index) => {
        if (observation.breakBefore) {
            finishRun();
            segmentIndex += 1;
        }

        const state: OccurrenceStreakState = observation.present ? "present" : "absent";
        if (!current || current.state !== state || current.segmentIndex !== segmentIndex) {
            finishRun();
            current = {
                state,
                startIndex: index,
                endIndex: index,
                length: 1,
                segmentIndex
            };
        } else {
            current = {
                ...current,
                endIndex: index,
                length: current.length + 1
            };
        }
        endedWithIneligibleRecord = false;
    });

    finishRun();

    const longestPresenceStreak = runs.reduce(
        (longest, run) => run.state === "present" ? Math.max(longest, run.length) : longest,
        0
    );
    const longestAbsenceStreak = runs.reduce(
        (longest, run) => run.state === "absent" ? Math.max(longest, run.length) : longest,
        0
    );

    return {
        runs,
        longestPresenceStreak,
        longestAbsenceStreak,
        currentStreak: endedWithIneligibleRecord || runs.length === 0 ? null : runs[runs.length - 1]
    };
}

/**
 * Computes draw-level presence/absence runs for one generic value.
 * Validated draws are ordered by their parsed drawAt instant. Pending/rejected
 * records interrupt a run but are never counted as trials or as absences.
 */
export function analyzeGenericOccurrenceStreaks(
    input: GenericOccurrenceStreaksInput
): GenericOccurrenceStreaks {
    const { definition, draws, value } = input;
    if (!Array.isArray(draws)) throw new Error("Generic analysis draws must be an array.");
    if (!Number.isSafeInteger(value) || value < definition.minNumber || value > definition.maxNumber) {
        throw new Error("Occurrence value must be a safe integer within the selected definition's range.");
    }

    for (const draw of draws) {
        const validation = validateDrawRecord(draw, definition);
        if (!validation.valid) {
            throw new Error("Invalid generic draw " + draw.drawId + ": " +
                validation.issues.map(issue => issue.code).join(", "));
        }
    }
    assertUniqueDrawIds(draws);

    const ordered = draws
        .map(draw => ({ draw, instant: Date.parse(draw.drawAt) }))
        .sort((a, b) => a.instant - b.instant);

    for (let index = 1; index < ordered.length; index += 1) {
        if (ordered[index - 1].instant === ordered[index].instant) {
            throw new Error("Distinct generic draws share the same instant; chronological sequence is ambiguous without an explicit sequence key.");
        }
    }

    const observations: OrderedObservation[] = [];
    let interrupted = false;
    let endedWithIneligibleRecord = false;
    for (const { draw } of ordered) {
        if (draw.status !== "validated") {
            interrupted = true;
            endedWithIneligibleRecord = true;
            continue;
        }
        observations.push({
            present: draw.numbers.includes(value),
            breakBefore: interrupted
        });
        interrupted = false;
        endedWithIneligibleRecord = false;
    }

    const summary = summarizeStreaks(observations);
    return {
        methodId: "generic-occurrence-streaks-v1",
        observationUnit: "draw-index",
        eligibleObservationCount: observations.length,
        ...summary,
        currentStreak: endedWithIneligibleRecord ? null : summary.currentStreak
    };
}

/**
 * Computes draw-level regional presence/absence runs for one station and an
 * explicit tier scope. A draw is one trial even if multiple selected result
 * rows contain the value. Pending/rejected records interrupt runs.
 */
export function analyzeRegionalOccurrenceStreaks(
    input: RegionalOccurrenceStreaksInput
): RegionalOccurrenceStreaks {
    const { definition, draws, stationId, tierIds, value } = input;
    if (!Array.isArray(draws)) throw new Error("Regional analysis draws must be an array.");
    if (!Array.isArray(tierIds) || tierIds.length === 0) {
        throw new Error("An explicit non-empty prize-tier scope is required.");
    }
    if (new Set(tierIds).size !== tierIds.length) {
        throw new Error("Prize-tier scope must not contain duplicate tier IDs.");
    }
    const tiers = new Map(definition.prizeTiers.map(tier => [tier.tierId, tier]));
    for (const tierId of tierIds) {
        if (!tiers.has(tierId)) throw new Error("Unknown prize tier in analysis scope: " + tierId);
    }
    if (definition.stationPolicy === "multiple" && (!stationId || !stationId.trim())) {
        throw new Error("An explicit stationId is required for a multi-station regional definition.");
    }
    if (stationId !== undefined && !stationId.trim()) {
        throw new Error("stationId must be a non-empty identifier when supplied.");
    }
    if (typeof value !== "string" || !/^\d+$/.test(value) ||
        !tierIds.some(tierId => tiers.get(tierId)?.digitLength === value.length)) {
        throw new Error("Occurrence value must be a digit string matching the digit length of at least one selected prize tier.");
    }

    for (const draw of draws) {
        const validation = validateRegionalLotteryDraw(draw, definition);
        if (!validation.valid) {
            throw new Error("Invalid regional draw " + draw.drawId + ": " +
                validation.issues.map(issue => issue.code).join(", "));
        }
    }
    assertUniqueDrawIds(draws);

    const ordered = draws
        .filter(draw => stationId === undefined ? draw.stationId === undefined : draw.stationId === stationId)
        .slice()
        .sort((a, b) => a.drawDate.localeCompare(b.drawDate));

    for (let index = 1; index < ordered.length; index += 1) {
        if (ordered[index - 1].drawDate === ordered[index].drawDate) {
            throw new Error("Distinct draws for the selected station share the same local date; sequence is ambiguous without an explicit evidence-backed sequence key.");
        }
    }

    const observations: OrderedObservation[] = [];
    let interrupted = false;
    let endedWithIneligibleRecord = false;
    for (const draw of ordered) {
        if (draw.status !== "validated") {
            interrupted = true;
            endedWithIneligibleRecord = true;
            continue;
        }
        observations.push({
            present: draw.results.some(result =>
                tierIds.includes(result.tierId) && result.value === value
            ),
            breakBefore: interrupted
        });
        interrupted = false;
        endedWithIneligibleRecord = false;
    }

    const summary = summarizeStreaks(observations);
    return {
        methodId: "regional-occurrence-streaks-v1",
        observationUnit: "draw-index",
        eligibleObservationCount: observations.length,
        ...(stationId === undefined ? {} : { stationId }),
        tierIds: [...tierIds],
        ...summary,
        currentStreak: endedWithIneligibleRecord ? null : summary.currentStreak
    };
}

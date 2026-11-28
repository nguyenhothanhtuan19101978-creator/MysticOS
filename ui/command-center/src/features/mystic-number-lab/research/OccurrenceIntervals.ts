import type { DrawRecord, LotteryDefinition } from "../contracts/MysticNumberLabContracts";
import type { RegionalLotteryDefinition, RegionalLotteryDraw } from "../contracts/RegionalLotteryContracts";
import { validateDrawRecord } from "../validation/validateDrawRecord";
import { validateRegionalLotteryDraw } from "../validation/validateRegionalLotteryDraw";

export interface GenericOccurrenceIntervalsInput {
    readonly definition: LotteryDefinition;
    readonly draws: readonly DrawRecord[];
    readonly value: number;
}

export interface RegionalOccurrenceIntervalsInput {
    readonly definition: RegionalLotteryDefinition;
    readonly draws: readonly RegionalLotteryDraw[];
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    /** Exact published prize-result string; leading zeroes are significant. */
    readonly value: string;
    readonly intervalUnit: "draw-index" | "calendar-day";
}

export interface GenericOccurrenceIntervals {
    readonly methodId: "generic-occurrence-intervals-v1";
    readonly observationUnit: "draw-index";
    readonly eligibleObservationCount: number;
    readonly occurrenceIndices: readonly number[];
    /** Differences between adjacent occurrence indices. */
    readonly completedIntervals: readonly number[];
    /** Distance from the final occurrence to the final eligible observation; null if never observed. */
    readonly trailingGap: number | null;
    readonly neverObserved: boolean;
}

export interface RegionalOccurrenceIntervals {
    readonly methodId: "regional-occurrence-intervals-v1";
    readonly observationUnit: "draw-index" | "calendar-day";
    readonly eligibleObservationCount: number;
    readonly stationId?: string;
    readonly tierIds: readonly string[];
    readonly occurrenceIndices: readonly number[];
    /** Draw-index or calendar-day differences, as declared by observationUnit. */
    readonly completedIntervals: readonly number[];
    /** Distance from the final occurrence to the final eligible observation in observationUnit. */
    readonly trailingGap: number | null;
    readonly neverObserved: boolean;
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

function intervalSummary(
    occurrenceIndices: readonly number[],
    eligibleObservationCount: number,
    observationUnit: "draw-index"
): Pick<GenericOccurrenceIntervals, "occurrenceIndices" | "completedIntervals" | "trailingGap" | "neverObserved">;
function intervalSummary(
    occurrenceIndices: readonly number[],
    eligibleObservationCount: number,
    observationUnit: "calendar-day",
    observationDates: readonly string[]
): Pick<RegionalOccurrenceIntervals, "occurrenceIndices" | "completedIntervals" | "trailingGap" | "neverObserved">;
function intervalSummary(
    occurrenceIndices: readonly number[],
    eligibleObservationCount: number,
    observationUnit: "draw-index" | "calendar-day",
    observationDates?: readonly string[]
): {
    occurrenceIndices: readonly number[];
    completedIntervals: readonly number[];
    trailingGap: number | null;
    neverObserved: boolean;
} {
    const neverObserved = occurrenceIndices.length === 0;
    if (neverObserved) {
        return { occurrenceIndices: [], completedIntervals: [], trailingGap: null, neverObserved: true };
    }

    const distance = (from: number, to: number): number => {
        if (observationUnit === "draw-index") return to - from;
        const fromDate = observationDates?.[from];
        const toDate = observationDates?.[to];
        if (!fromDate || !toDate) throw new Error("Calendar-day interval requires a complete ordered date sequence.");
        return (Date.parse(toDate + "T00:00:00Z") - Date.parse(fromDate + "T00:00:00Z")) / 86_400_000;
    };

    const completedIntervals = occurrenceIndices.slice(1).map((index, position) =>
        distance(occurrenceIndices[position], index)
    );
    return {
        occurrenceIndices: [...occurrenceIndices],
        completedIntervals,
        trailingGap: distance(occurrenceIndices[occurrenceIndices.length - 1], eligibleObservationCount - 1),
        neverObserved: false
    };
}

/**
 * Computes historical occurrence gaps over validated generic draws.
 * Draws are ordered by parsed drawAt instant; equal instants are rejected because
 * the DrawRecord contract has no secondary sequence key.
 */
export function analyzeGenericOccurrenceIntervals(
    input: GenericOccurrenceIntervalsInput
): GenericOccurrenceIntervals {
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

    const eligible = draws
        .filter(draw => draw.status === "validated")
        .map(draw => ({ draw, instant: Date.parse(draw.drawAt) }))
        .sort((a, b) => a.instant - b.instant);

    for (let index = 1; index < eligible.length; index += 1) {
        if (eligible[index - 1].instant === eligible[index].instant) {
            throw new Error("Distinct generic draws share the same instant; chronological sequence is ambiguous without an explicit sequence key.");
        }
    }

    const occurrenceIndices: number[] = [];
    eligible.forEach(({ draw }, index) => {
        if (draw.numbers.includes(value)) occurrenceIndices.push(index);
    });

    return {
        methodId: "generic-occurrence-intervals-v1",
        observationUnit: "draw-index",
        eligibleObservationCount: eligible.length,
        ...intervalSummary(occurrenceIndices, eligible.length, "draw-index")
    };
}

/**
 * Computes draw-level regional occurrence gaps for one explicit station stream
 * and selected prize tiers. A draw is one observation: matching multiple result
 * rows within that draw still contributes one occurrence to the sequence.
 */
export function analyzeRegionalOccurrenceIntervals(
    input: RegionalOccurrenceIntervalsInput
): RegionalOccurrenceIntervals {
    const { definition, draws, stationId, tierIds, value, intervalUnit } = input;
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
    if (intervalUnit !== "draw-index" && intervalUnit !== "calendar-day") {
        throw new Error("Regional intervalUnit must be draw-index or calendar-day.");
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

    const eligible = draws
        .filter(draw =>
            draw.status === "validated" &&
            (stationId === undefined ? draw.stationId === undefined : draw.stationId === stationId)
        )
        .slice()
        .sort((a, b) => a.drawDate.localeCompare(b.drawDate));

    for (let index = 1; index < eligible.length; index += 1) {
        if (eligible[index - 1].drawDate === eligible[index].drawDate) {
            throw new Error("Distinct draws for the selected station share the same local date; sequence is ambiguous without an explicit evidence-backed sequence key.");
        }
    }

    const occurrenceIndices: number[] = [];
    eligible.forEach((draw, index) => {
        const occurs = draw.results.some(result =>
            tierIds.includes(result.tierId) && result.value === value
        );
        if (occurs) occurrenceIndices.push(index);
    });

    const observationDates = eligible.map(draw => draw.drawDate);
    const summary = intervalUnit === "calendar-day"
        ? intervalSummary(occurrenceIndices, eligible.length, "calendar-day", observationDates)
        : intervalSummary(occurrenceIndices, eligible.length, "draw-index");

    return {
        methodId: "regional-occurrence-intervals-v1",
        observationUnit: intervalUnit,
        eligibleObservationCount: eligible.length,
        ...(stationId === undefined ? {} : { stationId }),
        tierIds: [...tierIds],
        ...summary
    };
}

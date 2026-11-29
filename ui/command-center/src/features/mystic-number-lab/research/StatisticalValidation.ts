export type EmpiricalAlternative = "greater" | "less" | "two-sided";

export interface EmpiricalNullTestInput {
    observedStatistic: number;
    surrogateStatistics: readonly number[];
    alternative: EmpiricalAlternative;
    nullModelId: string;
    nullModelVersion: string;
    statisticId: string;
    statisticVersion: string;
}

export interface EmpiricalNullTestResult {
    observedStatistic: number;
    alternative: EmpiricalAlternative;
    validSurrogateCount: number;
    exceedanceCount: number;
    pValue: number;
    minimumAttainablePValue: number;
    nullMean: number;
    nullStandardDeviation: number;
    effect: number;
    standardizedEffect: number | null;
    monteCarloStandardError: number;
    nullModel: { id: string; version: string };
    statistic: { id: string; version: string };
}

export type MultiplicityMethod = "holm" | "benjamini-hochberg";

export interface PValueFamilyMember {
    testId: string;
    pValue: number;
}

export interface MultiplicityOptions {
    method: MultiplicityMethod;
    alpha: number;
    familyId: string;
}

export interface AdjustedPValue extends PValueFamilyMember {
    adjustedPValue: number;
    rejectNull: boolean;
    method: MultiplicityMethod;
    alpha: number;
    familyId: string;
    familySize: number;
}

function assertNonBlank(value: string, field: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(`${field} must be a non-empty string.`);
    }
}

function assertFinite(value: number, field: string): void {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        throw new Error(`${field} must be finite.`);
    }
}

/**
 * Evaluates caller-supplied surrogate statistics. This function does not
 * generate surrogates or validate whether the declared null sampler is valid.
 */
export function evaluateEmpiricalNullTest(
    input: EmpiricalNullTestInput
): EmpiricalNullTestResult {
    assertFinite(input.observedStatistic, "observedStatistic");
    assertNonBlank(input.nullModelId, "nullModelId");
    assertNonBlank(input.nullModelVersion, "nullModelVersion");
    assertNonBlank(input.statisticId, "statisticId");
    assertNonBlank(input.statisticVersion, "statisticVersion");

    if (!["greater", "less", "two-sided"].includes(input.alternative)) {
        throw new Error("alternative must be greater, less or two-sided.");
    }
    if (!Array.isArray(input.surrogateStatistics) || input.surrogateStatistics.length === 0) {
        throw new Error("At least one valid surrogate statistic is required.");
    }
    input.surrogateStatistics.forEach((value, index) => {
        assertFinite(value, `surrogateStatistics[${index}]`);
    });

    const values = input.surrogateStatistics;
    const count = values.length;
    const upperCount = values.filter(value => value >= input.observedStatistic).length;
    const lowerCount = values.filter(value => value <= input.observedStatistic).length;
    const upperP = (1 + upperCount) / (count + 1);
    const lowerP = (1 + lowerCount) / (count + 1);

    let pValue: number;
    let exceedanceCount: number;
    if (input.alternative === "greater") {
        pValue = upperP;
        exceedanceCount = upperCount;
    } else if (input.alternative === "less") {
        pValue = lowerP;
        exceedanceCount = lowerCount;
    } else {
        pValue = Math.min(1, 2 * Math.min(upperP, lowerP));
        exceedanceCount = Math.min(upperCount, lowerCount);
    }

    const nullMean = values.reduce((sum, value) => sum + value, 0) / count;
    const squaredDeviation = values.reduce(
        (sum, value) => sum + (value - nullMean) ** 2,
        0
    );
    const nullStandardDeviation = count > 1
        ? Math.sqrt(squaredDeviation / (count - 1))
        : 0;
    const effect = input.observedStatistic - nullMean;
    const standardizedEffect = nullStandardDeviation > 0
        ? effect / nullStandardDeviation
        : null;
    const monteCarloStandardError = Math.sqrt(
        (pValue * (1 - pValue)) / (count + 1)
    );

    return {
        observedStatistic: input.observedStatistic,
        alternative: input.alternative,
        validSurrogateCount: count,
        exceedanceCount,
        pValue,
        minimumAttainablePValue: 1 / (count + 1),
        nullMean,
        nullStandardDeviation,
        effect,
        standardizedEffect,
        monteCarloStandardError,
        nullModel: { id: input.nullModelId, version: input.nullModelVersion },
        statistic: { id: input.statisticId, version: input.statisticVersion }
    };
}

/**
 * Adjusts a predeclared family of p-values. Input order is retained in output.
 * This function does not decide which tests belong to the family.
 */
export function correctPValueMultiplicity(
    family: readonly PValueFamilyMember[],
    options: MultiplicityOptions
): AdjustedPValue[] {
    assertNonBlank(options.familyId, "familyId");
    if (!Number.isFinite(options.alpha) || options.alpha <= 0 || options.alpha >= 1) {
        throw new Error("alpha must be strictly between 0 and 1.");
    }
    if (options.method !== "holm" && options.method !== "benjamini-hochberg") {
        throw new Error("Unsupported multiplicity correction method.");
    }

    const seen = new Set<string>();
    family.forEach((member, index) => {
        assertNonBlank(member.testId, `testId at index ${index}`);
        if (seen.has(member.testId)) {
            throw new Error("testId values must be unique within a family.");
        }
        seen.add(member.testId);
        if (!Number.isFinite(member.pValue) || member.pValue < 0 || member.pValue > 1) {
            throw new Error("pValue must be between 0 and 1.");
        }
    });

    const size = family.length;
    if (size === 0) return [];

    const sorted = family
        .map((member, index) => ({ ...member, index }))
        .sort((a, b) => a.pValue - b.pValue || a.index - b.index);
    const adjusted = new Array<number>(size);

    if (options.method === "holm") {
        let runningMaximum = 0;
        sorted.forEach((member, rank) => {
            const candidate = Math.min(1, (size - rank) * member.pValue);
            runningMaximum = Math.max(runningMaximum, candidate);
            adjusted[member.index] = runningMaximum;
        });
    } else {
        let runningMinimum = 1;
        for (let rank = size - 1; rank >= 0; rank -= 1) {
            const member = sorted[rank];
            const candidate = Math.min(1, (size * member.pValue) / (rank + 1));
            runningMinimum = Math.min(runningMinimum, candidate);
            adjusted[member.index] = runningMinimum;
        }
    }

    return family.map((member, index) => ({
        ...member,
        adjustedPValue: adjusted[index],
        rejectNull: adjusted[index] <= options.alpha,
        method: options.method,
        alpha: options.alpha,
        familyId: options.familyId,
        familySize: size
    }));
}

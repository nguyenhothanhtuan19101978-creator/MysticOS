import type {
    ResearchCompleteness,
    ResearchMethodIdentity,
    ResearchWindowBoundary,
    GenericResearchEligibilityResult,
    RegionalResearchEligibilityResult
} from "../validation/ResearchEligibility";
import type {
    GenericResearchDatasetIdentity,
    RegionalResearchDatasetIdentity,
    GenericEligibilityScope,
    RegionalEligibilityScope,
    ResearchSymbolEncoding,
    ResearchObservationOrdering
} from "../validation/ResearchEligibility";

export type StructuralResearchStage =
    | "descriptive_measurement"
    | "exploratory"
    | "null_testing"
    | "walk_forward_testing"
    | "replication";

interface StructuralResearchContextBase {
    readonly schemaVersion: 1;
    readonly method: ResearchMethodIdentity;
    readonly window: ResearchWindowBoundary;
    readonly observationUnit: string;
    readonly researchStage: StructuralResearchStage;
    readonly validationPolicyVersion: string;
    readonly eligibleDrawCount: number;
    readonly windowObservationCount: number;
    readonly completeness: ResearchCompleteness;
}

export interface GenericStructuralResearchContext extends StructuralResearchContextBase {
    readonly domain: "generic";
    readonly scope: GenericEligibilityScope;
    readonly symbolEncoding: ResearchSymbolEncoding & { readonly domain: "generic" };
    readonly observationOrdering: ResearchObservationOrdering & { readonly domain: "generic" };
    readonly datasetIdentity: GenericResearchDatasetIdentity;
}

export interface RegionalStructuralResearchContext extends StructuralResearchContextBase {
    readonly domain: "regional";
    readonly scope: RegionalEligibilityScope;
    readonly symbolEncoding: ResearchSymbolEncoding & { readonly domain: "regional" };
    readonly observationOrdering: ResearchObservationOrdering & { readonly domain: "regional" };
    readonly datasetIdentity: RegionalResearchDatasetIdentity;
}

export interface GenericStructuralResearchContextInput {
    readonly eligibility: GenericResearchEligibilityResult;
    readonly method: ResearchMethodIdentity;
    readonly window: ResearchWindowBoundary;
    readonly observationUnit: string;
    readonly researchStage: StructuralResearchStage;
}

export interface RegionalStructuralResearchContextInput {
    readonly eligibility: RegionalResearchEligibilityResult;
    readonly method: ResearchMethodIdentity;
    readonly window: ResearchWindowBoundary;
    readonly observationUnit: string;
    readonly researchStage: StructuralResearchStage;
}

function requireNonEmptyText(value: string, field: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function validateWindow(window: ResearchWindowBoundary, eligibleDrawCount: number): void {
    if (!window || window.unit !== "eligible-draws" ||
        !Number.isSafeInteger(window.startInclusive) ||
        !Number.isSafeInteger(window.endExclusive) ||
        window.startInclusive < 0 ||
        window.endExclusive <= window.startInclusive ||
        window.endExclusive > eligibleDrawCount) {
        throw new Error("Research window must be a non-empty eligible-draw range within the validated dataset bounds.");
    }
}

function validateCommon(
    method: ResearchMethodIdentity,
    window: ResearchWindowBoundary,
    observationUnit: string,
    researchStage: StructuralResearchStage,
    validationPolicyVersion: string,
    eligibleDrawCount: number
): void {
    if (!method) throw new Error("A research method identity is required.");
    requireNonEmptyText(method.methodId, "method.methodId");
    requireNonEmptyText(method.methodVersion, "method.methodVersion");
    requireNonEmptyText(observationUnit, "observationUnit");
    requireNonEmptyText(researchStage, "researchStage");
    requireNonEmptyText(validationPolicyVersion, "validationPolicyVersion");
    if (!Number.isSafeInteger(eligibleDrawCount) || eligibleDrawCount < 1) {
        throw new Error("eligibleDrawCount must be a positive safe integer.");
    }
    validateWindow(window, eligibleDrawCount);
}

function cloneCompleteness(value: ResearchCompleteness): ResearchCompleteness {
    if (!value ||
        !Number.isSafeInteger(value.suppliedDrawCount) ||
        !Number.isSafeInteger(value.eligibleDrawCount) ||
        !Array.isArray(value.calendarDateGaps) ||
        !Array.isArray(value.limitations)) {
        throw new Error("Research completeness metadata is invalid.");
    }
    return {
        suppliedDrawCount: value.suppliedDrawCount,
        eligibleDrawCount: value.eligibleDrawCount,
        calendarDateGaps: value.calendarDateGaps.map(gap => ({ ...gap })),
        limitations: [...value.limitations]
    };
}

function requireGenericIdentity(
    identity: GenericResearchDatasetIdentity | undefined,
    scope: GenericEligibilityScope,
    eligibleDrawCount: number
): GenericResearchDatasetIdentity {
    if (!identity) throw new Error("A dataset identity is required for reproducible structural research.");
    requireNonEmptyText(identity.datasetVersion, "datasetIdentity.datasetVersion");
    requireNonEmptyText(identity.contentHash, "datasetIdentity.contentHash");
    if (identity.lotteryTypeId !== scope.lotteryTypeId ||
        identity.regionId !== scope.regionId ||
        identity.definitionVersion !== scope.definitionVersion ||
        identity.drawCount !== eligibleDrawCount ||
        !/^sha256:[a-f0-9]{64}$/i.test(identity.contentHash)) {
        throw new Error("Generic dataset identity does not match the eligibility scope or draw count.");
    }
    return { ...identity };
}

function requireRegionalIdentity(
    identity: RegionalResearchDatasetIdentity | undefined,
    scope: RegionalEligibilityScope,
    eligibleDrawCount: number
): RegionalResearchDatasetIdentity {
    if (!identity) throw new Error("A dataset identity is required for reproducible structural research.");
    requireNonEmptyText(identity.datasetVersion, "datasetIdentity.datasetVersion");
    requireNonEmptyText(identity.contentHash, "datasetIdentity.contentHash");
    if (identity.lotteryTypeId !== scope.lotteryTypeId ||
        identity.issuerId !== scope.issuerId ||
        identity.issuanceId !== scope.issuanceId ||
        identity.regionId !== scope.regionId ||
        identity.definitionVersion !== scope.definitionVersion ||
        identity.stationId !== scope.stationId ||
        !Array.isArray(identity.tierIds) ||
        [...identity.tierIds].sort().length !== [...scope.tierIds].sort().length ||
        [...identity.tierIds].sort().some((tierId, index) => tierId !== [...scope.tierIds].sort()[index]) ||
        !Number.isSafeInteger(identity.resultCount) || identity.resultCount < 1 ||
        identity.drawCount !== eligibleDrawCount ||
        !/^sha256:[a-f0-9]{64}$/i.test(identity.contentHash)) {
        throw new Error("Regional dataset identity does not match the eligibility scope or draw count.");
    }
    return { ...identity, tierIds: [...identity.tierIds] };
}

/** Build an immutable-by-copy context for generic validated draw measurements. */
export function createGenericStructuralResearchContext(
    input: GenericStructuralResearchContextInput
): GenericStructuralResearchContext {
    const { eligibility } = input;
    if (!eligibility || eligibility.scope.domain !== "generic" ||
        eligibility.symbolEncoding.domain !== "generic" ||
        eligibility.observationOrdering.domain !== "generic") {
        throw new Error("Generic structural research requires generic eligibility metadata.");
    }
    validateCommon(
        input.method,
        input.window,
        input.observationUnit,
        input.researchStage,
        eligibility.policyVersion,
        eligibility.eligibleDrawCount
    );
    const completeness = cloneCompleteness(eligibility.completeness);
    const datasetIdentity = requireGenericIdentity(
        eligibility.datasetIdentity, eligibility.scope, eligibility.eligibleDrawCount
    );

    return {
        schemaVersion: 1,
        domain: "generic",
        scope: { ...eligibility.scope },
        symbolEncoding: { ...eligibility.symbolEncoding },
        observationOrdering: { ...eligibility.observationOrdering },
        method: { ...input.method },
        window: { ...input.window },
        observationUnit: input.observationUnit,
        researchStage: input.researchStage,
        validationPolicyVersion: eligibility.policyVersion,
        eligibleDrawCount: eligibility.eligibleDrawCount,
        windowObservationCount: input.window.endExclusive - input.window.startInclusive,
        datasetIdentity,
        completeness
    };
}

/** Build an immutable-by-copy context retaining regional issuer/station/tier identity. */
export function createRegionalStructuralResearchContext(
    input: RegionalStructuralResearchContextInput
): RegionalStructuralResearchContext {
    const { eligibility } = input;
    if (!eligibility || eligibility.scope.domain !== "regional" ||
        eligibility.symbolEncoding.domain !== "regional" ||
        eligibility.observationOrdering.domain !== "regional") {
        throw new Error("Regional structural research requires regional eligibility metadata.");
    }
    validateCommon(
        input.method,
        input.window,
        input.observationUnit,
        input.researchStage,
        eligibility.policyVersion,
        eligibility.eligibleDrawCount
    );
    const completeness = cloneCompleteness(eligibility.completeness);
    const datasetIdentity = requireRegionalIdentity(
        eligibility.datasetIdentity, eligibility.scope, eligibility.eligibleDrawCount
    );

    return {
        schemaVersion: 1,
        domain: "regional",
        scope: {
            ...eligibility.scope,
            tierIds: [...eligibility.scope.tierIds]
        },
        symbolEncoding: { ...eligibility.symbolEncoding },
        observationOrdering: { ...eligibility.observationOrdering },
        method: { ...input.method },
        window: { ...input.window },
        observationUnit: input.observationUnit,
        researchStage: input.researchStage,
        validationPolicyVersion: eligibility.policyVersion,
        eligibleDrawCount: eligibility.eligibleDrawCount,
        windowObservationCount: input.window.endExclusive - input.window.startInclusive,
        datasetIdentity,
        completeness
    };
}

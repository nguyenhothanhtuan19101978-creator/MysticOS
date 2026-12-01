import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";

const SHA256_PATTERN = /^sha256:[a-f0-9]{64}$/i;

export type P4NullModelSpecification =
    | {
        readonly modelId: "iid-categorical-permutation";
        readonly modelVersion: string;
        readonly seed: string;
        readonly replicates: number;
        readonly exchangeability: { readonly declared: true; readonly rationale: string };
    }
    | {
        readonly modelId: "circular-shift";
        readonly modelVersion: string;
        readonly seed: string;
        readonly replicates: number;
        readonly dependence: { readonly declared: true; readonly rationale: string };
    }
    | {
        readonly modelId: "block-permutation";
        readonly modelVersion: string;
        readonly seed: string;
        readonly replicates: number;
        readonly blockLength: number;
        readonly dependence: { readonly declared: true; readonly rationale: string };
    }
    | {
        readonly modelId: "stationary-bootstrap";
        readonly modelVersion: string;
        readonly seed: string;
        readonly replicates: number;
        readonly expectedBlockLength: number;
        readonly dependence: { readonly declared: true; readonly rationale: string };
    };

export interface P4NullValidationPreregistration {
    readonly statisticId: string;
    readonly statisticVersion: string;
    readonly alternative: "greater" | "less" | "two-sided";
    readonly nullModels: readonly P4NullModelSpecification[];
    readonly familyId: string;
    readonly familyTestIds: readonly string[];
    readonly multiplicityMethod: "holm" | "benjamini-hochberg";
    readonly alpha: number;
}

export interface P4WalkForwardPreregistration {
    readonly evaluationId: string;
    readonly evaluationVersion: string;
    readonly targetId: string;
    readonly targetVersion: string;
    readonly forecastHorizon: number;
    readonly scoringRuleId: string;
    readonly scoringRuleVersion: string;
    readonly scoreDirection: "higher-is-better" | "lower-is-better";
    readonly aggregation: "mean" | "median" | "worst-fold";
    readonly passThreshold: number;
    readonly mode: "expanding" | "rolling";
    readonly initialTrainingSize: number;
    readonly testWindowSize: number;
    readonly stepSize: number;
}

export interface P4ConformalPreregistration {
    readonly evaluationId: string;
    readonly evaluationVersion: string;
    readonly candidateUniverseId: string;
    readonly candidateUniverseVersion: string;
    readonly nonconformityScoreId: string;
    readonly nonconformityScoreVersion: string;
    readonly alpha: number;
    readonly calibrationStartInclusive: number;
    readonly calibrationEndExclusive: number;
    readonly evaluationStartInclusive: number;
    readonly evaluationEndExclusive: number;
    readonly exchangeability: "assumed" | "not-assumed";
    readonly rationale: string;
}

export interface P4ValidationPreregistrationInput {
    readonly schemaVersion: 1;
    readonly preregistrationId: string;
    readonly preregistrationVersion: string;
    readonly approvedAt: string;
    readonly protocolReference: string;
    readonly datasetContentHash: string;
    readonly contextHash: string;
    readonly eligibleDrawCount: number;
    readonly analysisWindow: {
        readonly startInclusive: number;
        readonly endExclusive: number;
    };
    readonly sourceSequenceSelection: {
        readonly stationId: string;
        readonly tierId: string;
        readonly withinDrawPosition: number;
    };
    readonly nullValidation: P4NullValidationPreregistration;
    readonly walkForward: P4WalkForwardPreregistration;
    readonly conformal: P4ConformalPreregistration;
}

export interface P4ValidationPreregistration extends P4ValidationPreregistrationInput {
    readonly configurationHash: string;
}

function requireText(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function requirePositiveInteger(value: unknown, field: string): asserts value is number {
    if (!Number.isSafeInteger(value) || (value as number) < 1) {
        throw new Error(field + " must be a positive safe integer.");
    }
}

function requireAlpha(value: unknown, field: string): asserts value is number {
    if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value >= 1) {
        throw new Error(field + " must be strictly between 0 and 1.");
    }
}

function freezeDeep<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        Object.values(value as Record<string, unknown>).forEach(child => freezeDeep(child));
        Object.freeze(value);
    }
    return value;
}

function cloneCanonical<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

function validateInput(input: P4ValidationPreregistrationInput): void {
    if (!input || input.schemaVersion !== 1) {
        throw new Error("Unsupported P4 validation preregistration schema.");
    }
    requireText(input.preregistrationId, "preregistrationId");
    requireText(input.preregistrationVersion, "preregistrationVersion");
    requireText(input.protocolReference, "protocolReference");
    requireText(input.datasetContentHash, "datasetContentHash");
    requireText(input.contextHash, "contextHash");
    if (!SHA256_PATTERN.test(input.datasetContentHash) || !SHA256_PATTERN.test(input.contextHash)) {
        throw new Error("P4 preregistration dataset and context identities must be SHA-256 hashes.");
    }
    const approvedAt = Date.parse(input.approvedAt);
    if (!Number.isFinite(approvedAt) || new Date(approvedAt).toISOString() !== input.approvedAt) {
        throw new Error("approvedAt must be a canonical ISO timestamp.");
    }
    requirePositiveInteger(input.eligibleDrawCount, "eligibleDrawCount");
    const window = input.analysisWindow;
    if (!window || !Number.isSafeInteger(window.startInclusive) ||
        !Number.isSafeInteger(window.endExclusive) || window.startInclusive < 0 ||
        window.endExclusive <= window.startInclusive || window.endExclusive > input.eligibleDrawCount) {
        throw new Error("analysisWindow must be a non-empty range inside eligibleDrawCount.");
    }

    const selection = input.sourceSequenceSelection;
    requireText(selection?.stationId, "sourceSequenceSelection.stationId");
    requireText(selection?.tierId, "sourceSequenceSelection.tierId");
    if (!Number.isSafeInteger(selection.withinDrawPosition) || selection.withinDrawPosition < 0) {
        throw new Error("sourceSequenceSelection.withinDrawPosition must be a non-negative safe integer.");
    }

    const nullSpec = input.nullValidation;
    requireText(nullSpec?.statisticId, "nullValidation.statisticId");
    requireText(nullSpec?.statisticVersion, "nullValidation.statisticVersion");
    requireText(nullSpec?.familyId, "nullValidation.familyId");
    if (!["greater", "less", "two-sided"].includes(nullSpec.alternative) ||
        !["holm", "benjamini-hochberg"].includes(nullSpec.multiplicityMethod)) {
        throw new Error("Null validation alternative or multiplicity method is unsupported.");
    }
    requireAlpha(nullSpec.alpha, "nullValidation.alpha");
    if (!Array.isArray(nullSpec.familyTestIds) || nullSpec.familyTestIds.length === 0 ||
        nullSpec.familyTestIds.some(id => typeof id !== "string" || !id.trim()) ||
        new Set(nullSpec.familyTestIds).size !== nullSpec.familyTestIds.length) {
        throw new Error("Null validation requires a fixed, non-empty family of unique test IDs.");
    }
    if (nullSpec.familyTestIds.length !== 1 || nullSpec.familyTestIds[0] !== nullSpec.statisticId) {
        throw new Error("P5.8.6 currently requires a singleton null-test family matching statisticId; multi-test family execution is not yet registered.");
    }
    if (!Array.isArray(nullSpec.nullModels) || nullSpec.nullModels.length === 0) {
        throw new Error("At least one explicitly selected null model is required.");
    }
    const nullModelIds = new Set<string>();
    for (const [index, model] of nullSpec.nullModels.entries()) {
        requireText(model.modelId, "nullValidation.nullModels[" + index + "].modelId");
        requireText(model.modelVersion, "nullValidation.nullModels[" + index + "].modelVersion");
        requireText(model.seed, "nullValidation.nullModels[" + index + "].seed");
        requirePositiveInteger(model.replicates, "nullValidation.nullModels[" + index + "].replicates");
        if (nullModelIds.has(model.modelId)) throw new Error("Null model IDs must be unique.");
        nullModelIds.add(model.modelId);
        if (model.modelId === "iid-categorical-permutation") {
            requireText(model.exchangeability?.rationale, "IID exchangeability rationale");
            if (model.exchangeability?.declared !== true) throw new Error("IID permutation requires an explicit exchangeability declaration.");
        } else if (model.modelId === "circular-shift") {
            requireText(model.dependence?.rationale, "Circular-shift dependence rationale");
            if (model.dependence?.declared !== true) throw new Error("Circular shift requires an explicit dependence declaration.");
        } else if (model.modelId === "block-permutation") {
            requirePositiveInteger(model.blockLength, "block-permutation blockLength");
            if (model.blockLength < 2 || model.blockLength >= input.analysisWindow.endExclusive - input.analysisWindow.startInclusive ||
                (input.analysisWindow.endExclusive - input.analysisWindow.startInclusive) % model.blockLength !== 0) {
                throw new Error("Block-permutation blockLength must be >= 2, smaller than and exactly divide the analysis-window length.");
            }
            requireText(model.dependence?.rationale, "Block-permutation dependence rationale");
            if (model.dependence?.declared !== true) throw new Error("Block permutation requires an explicit dependence declaration.");
        } else if (model.modelId === "stationary-bootstrap") {
            if (typeof model.expectedBlockLength !== "number" || !Number.isFinite(model.expectedBlockLength) ||
                model.expectedBlockLength < 1 || model.expectedBlockLength > input.analysisWindow.endExclusive - input.analysisWindow.startInclusive) {
                throw new Error("Stationary-bootstrap expectedBlockLength must be finite and inside the analysis-window length.");
            }
            requireText(model.dependence?.rationale, "Stationary-bootstrap dependence rationale");
            if (model.dependence?.declared !== true) throw new Error("Stationary bootstrap requires an explicit dependence declaration.");
        } else {
            throw new Error("Unregistered null model; P4 preregistration fails closed.");
        }
    }

    const walk = input.walkForward;
    for (const [field, value] of Object.entries({
        evaluationId: walk?.evaluationId,
        evaluationVersion: walk?.evaluationVersion,
        targetId: walk?.targetId,
        targetVersion: walk?.targetVersion,
        scoringRuleId: walk?.scoringRuleId,
        scoringRuleVersion: walk?.scoringRuleVersion
    })) requireText(value, "walkForward." + field);
    requirePositiveInteger(walk.forecastHorizon, "walkForward.forecastHorizon");
    requirePositiveInteger(walk.initialTrainingSize, "walkForward.initialTrainingSize");
    requirePositiveInteger(walk.testWindowSize, "walkForward.testWindowSize");
    requirePositiveInteger(walk.stepSize, "walkForward.stepSize");
    if (walk.stepSize < walk.testWindowSize || !["expanding", "rolling"].includes(walk.mode) ||
        !["higher-is-better", "lower-is-better"].includes(walk.scoreDirection) ||
        !["mean", "median", "worst-fold"].includes(walk.aggregation) ||
        !Number.isFinite(walk.passThreshold)) {
        throw new Error("Walk-forward schedule, score direction and pass threshold must be explicit and valid.");
    }
    if (walk.initialTrainingSize + walk.forecastHorizon + walk.testWindowSize > window.endExclusive - window.startInclusive) {
        throw new Error("Walk-forward training, forecast horizon and test window exceed the preregistered analysis window.");
    }

    const conformal = input.conformal;
    for (const [field, value] of Object.entries({
        evaluationId: conformal?.evaluationId,
        evaluationVersion: conformal?.evaluationVersion,
        candidateUniverseId: conformal?.candidateUniverseId,
        candidateUniverseVersion: conformal?.candidateUniverseVersion,
        nonconformityScoreId: conformal?.nonconformityScoreId,
        nonconformityScoreVersion: conformal?.nonconformityScoreVersion,
        rationale: conformal?.rationale
    })) requireText(value, "conformal." + field);
    requireAlpha(conformal.alpha, "conformal.alpha");
    if (conformal.exchangeability !== "assumed" && conformal.exchangeability !== "not-assumed") {
        throw new Error("Conformal exchangeability stance must be explicit.");
    }
    const { calibrationStartInclusive: cs, calibrationEndExclusive: ce,
        evaluationStartInclusive: es, evaluationEndExclusive: ee } = conformal;
    if (![cs, ce, es, ee].every(Number.isSafeInteger) || cs < window.startInclusive ||
        ce <= cs || es < ce || ee <= es || ee > window.endExclusive) {
        throw new Error("Conformal calibration and evaluation partitions must be ordered, non-overlapping and inside the analysis window.");
    }
}

/**
 * Validates and freezes a preregistered P4 protocol. This function deliberately
 * supplies no defaults and does not execute a statistical test or prediction.
 */
export async function createP4ValidationPreregistration(
    input: P4ValidationPreregistrationInput
): Promise<P4ValidationPreregistration> {
    validateInput(input);
    const detached = cloneCanonical(input);
    const configurationHash = await hashExperimentSnapshotPayload(detached);
    return freezeDeep({ ...detached, configurationHash });
}

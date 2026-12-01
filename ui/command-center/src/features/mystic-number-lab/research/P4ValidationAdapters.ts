import {
    generateBlockPermutationSurrogates,
    generateCircularShiftSurrogates,
    generateIidCategoricalPermutationSurrogates,
    generateStationaryBootstrapSurrogates,
    type NullModelIdentity
} from "./NullModels";
import {
    evaluateSurrogateMetricTest,
    type MetricAdapter,
    type SurrogateMetricTestResult
} from "./MetricEvaluation";
import { correctPValueMultiplicity } from "./StatisticalValidation";
import {
    evaluateWalkForward,
    type WalkForwardObservation,
    type WalkForwardEvaluationResult
} from "./WalkForwardEvaluation";
import {
    calibrateConformalPredictor,
    createConformalPredictionSet,
    evaluateConformalSetCoverage,
    type ConformalCandidate,
    type ConformalCalibrationResult,
    type ConformalSetCoverageResult
} from "./ConformalPrediction";
import {
    hashExperimentSnapshotPayload
} from "./ImmutableSnapshotStore";
import type {
    P4ValidationPreregistration,
    P4NullModelSpecification
} from "./P4ValidationPreregistration";
import type { P4SourceSequenceExecution } from "./P4SourceSequenceExecution";

export interface P4ValidationArtifact<TStage extends string, TResult> {
    readonly schemaVersion: 1;
    readonly stage: TStage;
    readonly preregistration: {
        readonly id: string;
        readonly version: string;
        readonly configurationHash: string;
        readonly datasetContentHash: string;
        readonly contextHash: string;
        readonly sourceSequenceSelection: P4ValidationPreregistration["sourceSequenceSelection"];
    };
    readonly inputHash: string;
    readonly input: unknown;
    readonly resultHash: string;
    readonly result: TResult;
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function assertHash(value: unknown, field: string): asserts value is string {
    assertNonBlank(value, field);
    if (!/^sha256:[a-f0-9]{64}$/i.test(value)) {
        throw new Error(field + " must be a SHA-256 hash.");
    }
}

async function assertPreregistration(preregistration: P4ValidationPreregistration): Promise<void> {
    if (!preregistration || preregistration.schemaVersion !== 1) {
        throw new Error("A validated P4 preregistration is required.");
    }
    assertNonBlank(preregistration.preregistrationId, "preregistrationId");
    assertNonBlank(preregistration.preregistrationVersion, "preregistrationVersion");
    assertHash(preregistration.configurationHash, "configurationHash");
    assertHash(preregistration.datasetContentHash, "datasetContentHash");
    assertHash(preregistration.contextHash, "contextHash");
    const { configurationHash, ...payload } = preregistration;
    const expectedHash = await hashExperimentSnapshotPayload(payload);
    if (configurationHash.toLowerCase() !== expectedHash) {
        throw new Error("P4 preregistration configuration hash does not match its payload.");
    }
}

function assertContextIdentity(
    preregistration: P4ValidationPreregistration,
    datasetContentHash: string,
    contextHash: string
): void {
    assertHash(datasetContentHash, "datasetContentHash");
    assertHash(contextHash, "contextHash");
    if (datasetContentHash.toLowerCase() !== preregistration.datasetContentHash.toLowerCase() ||
        contextHash.toLowerCase() !== preregistration.contextHash.toLowerCase()) {
        throw new Error("P4 adapter dataset/context identities do not match the preregistered identities.");
    }
}

function freezeDeep<T>(value: T): T {
    if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
        Object.values(value as Record<string, unknown>).forEach(child => freezeDeep(child));
        Object.freeze(value);
    }
    return value;
}

function immutableResult<T>(value: T): T {
    return freezeDeep(JSON.parse(JSON.stringify(value)) as T);
}

async function createArtifact<TStage extends string, TResult>(
    stage: TStage,
    preregistration: P4ValidationPreregistration,
    input: unknown,
    result: TResult
): Promise<P4ValidationArtifact<TStage, TResult>> {
    const detachedInput = immutableResult(input);
    const inputHash = await hashExperimentSnapshotPayload(detachedInput);
    const detachedResult = immutableResult(result);
    const resultHash = await hashExperimentSnapshotPayload(detachedResult);
    return Object.freeze({
        schemaVersion: 1,
        stage,
        preregistration: Object.freeze({
            id: preregistration.preregistrationId,
            version: preregistration.preregistrationVersion,
            configurationHash: preregistration.configurationHash,
            datasetContentHash: preregistration.datasetContentHash,
            contextHash: preregistration.contextHash,
            sourceSequenceSelection: preregistration.sourceSequenceSelection
        }),
        inputHash,
        input: detachedInput,
        resultHash,
        result: detachedResult
    });
}

export interface P4NullValidationResult {
    readonly model: NullModelIdentity;
    readonly evaluation: SurrogateMetricTestResult;
    readonly multiplicity: {
        readonly familyId: string;
        readonly method: "holm" | "benjamini-hochberg";
        readonly alpha: number;
        readonly familySize: number;
        readonly adjustedPValue: number;
        readonly rejectNull: boolean;
    };
    readonly samplerMetadata: {
        readonly algorithm: string;
        readonly preservedProperties: readonly string[];
        readonly disruptedProperties: readonly string[];
        readonly assumptions: readonly string[];
        readonly limitations: readonly string[];
    };
}

/**
 * Executes one preregistered null model against the single declared statistic.
 * A multi-test family must be implemented as an explicit family adapter rather
 * than silently treating an incomplete family as complete.
 */
export async function executeP4NullValidation(input: {
    readonly preregistration: P4ValidationPreregistration;
    readonly datasetContentHash: string;
    readonly contextHash: string;
    readonly modelId: P4NullModelSpecification["modelId"];
    readonly observations: readonly string[];
    readonly metric: MetricAdapter<string>;
    readonly testId: string;
}): Promise<P4ValidationArtifact<"p4_null_validation", P4NullValidationResult>> {
    const preregistration = input.preregistration;
    await assertPreregistration(preregistration);
    assertContextIdentity(preregistration, input.datasetContentHash, input.contextHash);
    const protocol = preregistration.nullValidation;
    if (protocol.familyTestIds.length !== 1 || protocol.familyTestIds[0] !== input.testId ||
        input.testId !== protocol.statisticId) {
        throw new Error("This adapter requires a preregistered singleton family whose testId matches statisticId.");
    }
    if (input.metric.id !== protocol.statisticId ||
        input.metric.version !== protocol.statisticVersion) {
        throw new Error("Metric identity/version does not match the preregistered statistic.");
    }
    const expectedCount = preregistration.analysisWindow.endExclusive -
        preregistration.analysisWindow.startInclusive;
    if (!Array.isArray(input.observations) || input.observations.length !== expectedCount) {
        throw new Error("Null-validation observations must exactly match the preregistered analysis-window length.");
    }
    const specification = protocol.nullModels.find(model => model.modelId === input.modelId);
    if (!specification) throw new Error("Requested null model is not present in the preregistration.");
    if (specification.modelVersion !== "1.0.0") {
        throw new Error("Requested null-model version is not implemented by this adapter.");
    }
    if (input.observations.length < 2) throw new Error("Null validation requires at least two observations.");

    let generated:
        | ReturnType<typeof generateIidCategoricalPermutationSurrogates>
        | ReturnType<typeof generateCircularShiftSurrogates>
        | ReturnType<typeof generateBlockPermutationSurrogates>
        | ReturnType<typeof generateStationaryBootstrapSurrogates>;

    if (specification.modelId === "iid-categorical-permutation") {
        generated = generateIidCategoricalPermutationSurrogates({
            observations: input.observations,
            replicates: specification.replicates,
            seed: specification.seed,
            exchangeability: specification.exchangeability
        });
    } else if (specification.modelId === "circular-shift") {
        generated = generateCircularShiftSurrogates({
            observations: input.observations,
            replicates: specification.replicates,
            seed: specification.seed,
            dependence: specification.dependence
        });
    } else if (specification.modelId === "block-permutation") {
        generated = generateBlockPermutationSurrogates({
            observations: input.observations,
            replicates: specification.replicates,
            seed: specification.seed,
            dependence: specification.dependence,
            blockLength: specification.blockLength
        });
    } else {
        generated = generateStationaryBootstrapSurrogates({
            observations: input.observations,
            replicates: specification.replicates,
            seed: specification.seed,
            dependence: specification.dependence,
            expectedBlockLength: specification.expectedBlockLength
        });
    }

    const evaluation = evaluateSurrogateMetricTest({
        observations: input.observations,
        surrogateReplicates: generated.replicates,
        metric: input.metric,
        alternative: protocol.alternative,
        nullModel: generated.model,
        ...("replicateMetadata" in generated
            ? { replicateMetadata: generated.replicateMetadata }
            : {})
    });
    const [adjustment] = correctPValueMultiplicity([{
        testId: input.testId,
        pValue: evaluation.empiricalTest.pValue
    }], {
        familyId: protocol.familyId,
        method: protocol.multiplicityMethod,
        alpha: protocol.alpha
    });
    const result: P4NullValidationResult = {
        model: generated.model,
        evaluation,
        multiplicity: {
            familyId: protocol.familyId,
            method: protocol.multiplicityMethod,
            alpha: protocol.alpha,
            familySize: 1,
            adjustedPValue: adjustment.adjustedPValue,
            rejectNull: adjustment.rejectNull
        },
        samplerMetadata: {
            algorithm: generated.algorithm,
            preservedProperties: generated.preservedProperties,
            disruptedProperties: generated.disruptedProperties,
            assumptions: generated.assumptions,
            limitations: generated.limitations
        }
    };
    return createArtifact("p4_null_validation", preregistration, {
        model: specification,
        datasetContentHash: input.datasetContentHash,
        contextHash: input.contextHash,
        observations: input.observations,
        metric: { id: input.metric.id, version: input.metric.version },
        testId: input.testId
    }, result);
}

/**
 * Trusted source-sequence entrypoint for registered null-validation executors.
 * The observations passed to the statistical adapter are taken only from the
 * immutable coordinator-created execution envelope; callers cannot supply a
 * second observations array through this API.
 */
export async function executeP4NullValidationFromSourceSequence(input:
    Omit<Parameters<typeof executeP4NullValidation>[0], "observations"> & {
        readonly execution: P4SourceSequenceExecution;
    }
): Promise<P4ValidationArtifact<"p4_null_validation", P4NullValidationResult>> {
    const { execution, ...adapterInput } = input;
    if (execution.stage !== "p4_null_validation" ||
        execution.mappingId !== "categorical-values-v1" ||
        !Array.isArray(execution.observations) ||
        execution.observations.some(value => typeof value !== "string")) {
        throw new Error("Null-validation requires a canonical categorical source-sequence execution.");
    }
    const artifact = await executeP4NullValidation({
        ...adapterInput,
        observations: execution.observations as readonly string[]
    });
    return createArtifact(artifact.stage, input.preregistration, {
        ...(artifact.input as Record<string, unknown>),
        sourceProjectionConsumption: execution.sourceProjectionConsumption
    }, artifact.result);
}

export interface P4WalkForwardTargetAdapter<TObservation, TModel> {
    readonly id: string;
    readonly version: string;
    fit(
        training: readonly WalkForwardObservation<TObservation>[],
        forecastHorizon: number
    ): TModel;
}

export interface P4WalkForwardScoringAdapter<TObservation, TModel> {
    readonly id: string;
    readonly version: string;
    evaluate(
        model: TModel,
        test: readonly WalkForwardObservation<TObservation>[],
        forecastHorizon: number
    ): number;
}

export interface P4WalkForwardResult {
    readonly evaluation: WalkForwardEvaluationResult;
    readonly aggregateScore: number;
    readonly aggregation: "mean" | "median" | "worst-fold";
    readonly scoreDirection: "higher-is-better" | "lower-is-better";
    readonly passThreshold: number;
    readonly passed: boolean;
}

function aggregateFoldScores(
    scores: readonly number[],
    aggregation: "mean" | "median" | "worst-fold",
    direction: "higher-is-better" | "lower-is-better"
): number {
    if (scores.length === 0) throw new Error("Walk-forward evaluation produced no complete folds.");
    if (aggregation === "mean") return scores.reduce((sum, value) => sum + value, 0) / scores.length;
    if (aggregation === "median") {
        const sorted = [...scores].sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);
        return sorted.length % 2 === 0
            ? (sorted[middle - 1] + sorted[middle]) / 2
            : sorted[middle];
    }
    return direction === "higher-is-better"
        ? Math.min(...scores)
        : Math.max(...scores);
}

export async function executeP4WalkForwardValidation<TObservation, TModel>(input: {
    readonly preregistration: P4ValidationPreregistration;
    readonly datasetContentHash: string;
    readonly contextHash: string;
    readonly observations: readonly WalkForwardObservation<TObservation>[];
    readonly target: P4WalkForwardTargetAdapter<TObservation, TModel>;
    readonly scoringRule: P4WalkForwardScoringAdapter<TObservation, TModel>;
}): Promise<P4ValidationArtifact<"p4_walk_forward_validation", P4WalkForwardResult>> {
    const preregistration = input.preregistration;
    await assertPreregistration(preregistration);
    assertContextIdentity(preregistration, input.datasetContentHash, input.contextHash);
    const protocol = preregistration.walkForward;
    if (input.target.id !== protocol.targetId || input.target.version !== protocol.targetVersion) {
        throw new Error("Walk-forward target identity/version does not match preregistration.");
    }
    if (input.scoringRule.id !== protocol.scoringRuleId ||
        input.scoringRule.version !== protocol.scoringRuleVersion) {
        throw new Error("Walk-forward scoring rule identity/version does not match preregistration.");
    }
    const expectedCount = preregistration.analysisWindow.endExclusive -
        preregistration.analysisWindow.startInclusive;
    if (!Array.isArray(input.observations) || input.observations.length !== expectedCount) {
        throw new Error("Walk-forward observations must exactly match the preregistered analysis-window length.");
    }
    const evaluation = evaluateWalkForward<TObservation, TModel>({
        observations: input.observations,
        config: {
            evaluationId: protocol.evaluationId,
            version: protocol.evaluationVersion,
            mode: protocol.mode,
            initialTrainingSize: protocol.initialTrainingSize,
            testWindowSize: protocol.testWindowSize,
            stepSize: protocol.stepSize
        },
        fit: (training: readonly WalkForwardObservation<TObservation>[]) =>
            input.target.fit(training, protocol.forecastHorizon),
        evaluate: (model: TModel, test: readonly WalkForwardObservation<TObservation>[]) =>
            input.scoringRule.evaluate(model, test, protocol.forecastHorizon)
    });
    const aggregateScore = aggregateFoldScores(
        evaluation.folds.map(fold => fold.score),
        protocol.aggregation,
        protocol.scoreDirection
    );
    const passed = protocol.scoreDirection === "higher-is-better"
        ? aggregateScore >= protocol.passThreshold
        : aggregateScore <= protocol.passThreshold;
    const result: P4WalkForwardResult = {
        evaluation,
        aggregateScore,
        aggregation: protocol.aggregation,
        scoreDirection: protocol.scoreDirection,
        passThreshold: protocol.passThreshold,
        passed
    };
    return createArtifact("p4_walk_forward_validation", preregistration, {
        target: { id: input.target.id, version: input.target.version },
        scoringRule: { id: input.scoringRule.id, version: input.scoringRule.version },
        datasetContentHash: input.datasetContentHash,
        contextHash: input.contextHash,
        aggregation: protocol.aggregation,
        forecastHorizon: protocol.forecastHorizon,
        observations: input.observations
    }, result);
}

/** Walk-forward counterpart that derives all dated observations from the immutable execution envelope. */
export async function executeP4WalkForwardValidationFromSourceSequence<TModel>(input:
    Omit<Parameters<typeof executeP4WalkForwardValidation<string, TModel>>[0], "observations"> & {
        readonly execution: P4SourceSequenceExecution;
    }
): Promise<P4ValidationArtifact<"p4_walk_forward_validation", P4WalkForwardResult>> {
    const { execution, ...adapterInput } = input;
    if (execution.stage !== "p4_walk_forward_validation" ||
        execution.mappingId !== "dated-categorical-values-v1" ||
        !Array.isArray(execution.observations) ||
        execution.observations.some(value => !value || typeof value !== "object" ||
            typeof (value as { observedAt?: unknown }).observedAt !== "string" ||
            typeof (value as { value?: unknown }).value !== "string")) {
        throw new Error("Walk-forward validation requires canonical dated categorical source-sequence observations.");
    }
    const artifact = await executeP4WalkForwardValidation<string, TModel>({
        ...adapterInput,
        observations: execution.observations as readonly WalkForwardObservation<string>[]
    });
    return createArtifact(artifact.stage, input.preregistration, {
        ...(artifact.input as Record<string, unknown>),
        sourceProjectionConsumption: execution.sourceProjectionConsumption
    }, artifact.result);
}

export interface P4ConformalScoringAdapter<TObservation> {
    readonly id: string;
    readonly version: string;
    calibrationScore(observation: TObservation): number;
    candidateScore(candidateId: string, observation: TObservation): number;
}

export interface P4ConformalResult {
    readonly calibration: ConformalCalibrationResult;
    readonly evaluation: ConformalSetCoverageResult;
    readonly candidateUniverseSize: number;
    readonly selectedCandidateIdsByCase: readonly (readonly string[])[];
    readonly formalCoverageClaim: ConformalCalibrationResult["coverageClaim"];
    readonly warning: string | null;
}

export async function executeP4ConformalValidation<TObservation extends { readonly actualCandidateId: string }>(input: {
    readonly preregistration: P4ValidationPreregistration;
    readonly datasetContentHash: string;
    readonly contextHash: string;
    readonly observations: readonly TObservation[];
    readonly candidateUniverse: {
        readonly id: string;
        readonly version: string;
        readonly candidates: readonly { readonly candidateId: string; readonly label: string }[];
    };
    readonly scoring: P4ConformalScoringAdapter<TObservation>;
}): Promise<P4ValidationArtifact<"p4_conformal_validation", P4ConformalResult>> {
    const preregistration = input.preregistration;
    await assertPreregistration(preregistration);
    assertContextIdentity(preregistration, input.datasetContentHash, input.contextHash);
    const protocol = preregistration.conformal;
    if (input.candidateUniverse.id !== protocol.candidateUniverseId ||
        input.candidateUniverse.version !== protocol.candidateUniverseVersion) {
        throw new Error("Conformal candidate-universe identity/version does not match preregistration.");
    }
    if (input.scoring.id !== protocol.nonconformityScoreId ||
        input.scoring.version !== protocol.nonconformityScoreVersion) {
        throw new Error("Conformal nonconformity-score identity/version does not match preregistration.");
    }
    const expectedCount = preregistration.analysisWindow.endExclusive -
        preregistration.analysisWindow.startInclusive;
    if (!Array.isArray(input.observations) || input.observations.length !== expectedCount) {
        throw new Error("Conformal observations must exactly match the preregistered analysis-window length.");
    }
    const universeIds = new Set<string>();
    input.candidateUniverse.candidates.forEach((candidate, index) => {
        assertNonBlank(candidate.candidateId, "candidateUniverse.candidates[" + index + "].candidateId");
        assertNonBlank(candidate.label, "candidateUniverse.candidates[" + index + "].label");
        if (universeIds.has(candidate.candidateId)) throw new Error("Candidate universe IDs must be unique.");
        universeIds.add(candidate.candidateId);
    });
    if (universeIds.size === 0) throw new Error("Candidate universe must not be empty.");

    const calibrationObservations = input.observations.slice(
        protocol.calibrationStartInclusive - preregistration.analysisWindow.startInclusive,
        protocol.calibrationEndExclusive - preregistration.analysisWindow.startInclusive
    );
    const evaluationObservations = input.observations.slice(
        protocol.evaluationStartInclusive - preregistration.analysisWindow.startInclusive,
        protocol.evaluationEndExclusive - preregistration.analysisWindow.startInclusive
    );
    if (calibrationObservations.length === 0 || evaluationObservations.length === 0) {
        throw new Error("Conformal calibration and evaluation partitions must both contain observations.");
    }
    const calibrationScores = calibrationObservations.map((observation, index) => {
        const score = input.scoring.calibrationScore(observation);
        if (!Number.isFinite(score) || score < 0) {
            throw new Error("Conformal calibration score at index " + index + " must be finite and non-negative.");
        }
        return score;
    });
    const calibration = calibrateConformalPredictor({
        evaluationId: protocol.evaluationId,
        version: protocol.evaluationVersion,
        alpha: protocol.alpha,
        calibrationScores,
        exchangeability: protocol.exchangeability
    });

    const selectedCandidateIdsByCase: string[][] = [];
    const coverageRecords = evaluationObservations.map((observation, index) => {
        const candidates: ConformalCandidate[] = input.candidateUniverse.candidates.map(candidate => {
            const nonconformityScore = input.scoring.candidateScore(candidate.candidateId, observation);
            if (!Number.isFinite(nonconformityScore) || nonconformityScore < 0) {
                throw new Error("Candidate nonconformity score at evaluation index " + index + " must be finite and non-negative.");
            }
            return { ...candidate, nonconformityScore };
        });
        const predictionSet = createConformalPredictionSet({ calibration, candidates });
        const selectedIds = predictionSet.selectedCandidates.map(candidate => candidate.candidateId);
        selectedCandidateIdsByCase.push(selectedIds);
        const actualCandidateId = observation.actualCandidateId;
        if (typeof actualCandidateId !== "string" || !universeIds.has(actualCandidateId)) {
            throw new Error("Evaluation observation " + index + " must identify an actual candidate in the preregistered universe.");
        }
        return { actual: actualCandidateId, predictionSet: selectedIds };
    });
    const evaluation = evaluateConformalSetCoverage(coverageRecords);
    const result: P4ConformalResult = {
        calibration,
        evaluation,
        candidateUniverseSize: input.candidateUniverse.candidates.length,
        selectedCandidateIdsByCase,
        formalCoverageClaim: calibration.coverageClaim,
        warning: calibration.warning
    };
    return createArtifact("p4_conformal_validation", preregistration, {
        candidateUniverse: {
            id: input.candidateUniverse.id,
            version: input.candidateUniverse.version,
            candidates: input.candidateUniverse.candidates
        },
        scoring: { id: input.scoring.id, version: input.scoring.version },
        datasetContentHash: input.datasetContentHash,
        contextHash: input.contextHash,
        calibrationRange: {
            startInclusive: protocol.calibrationStartInclusive,
            endExclusive: protocol.calibrationEndExclusive
        },
        evaluationRange: {
            startInclusive: protocol.evaluationStartInclusive,
            endExclusive: protocol.evaluationEndExclusive
        },
        observations: input.observations
    }, result);
}

/** Conformal counterpart that derives actual candidate IDs only from the immutable execution envelope. */
export async function executeP4ConformalValidationFromSourceSequence(input:
    Omit<Parameters<typeof executeP4ConformalValidation<{ readonly actualCandidateId: string }>>[0], "observations"> & {
        readonly execution: P4SourceSequenceExecution;
    }
): Promise<P4ValidationArtifact<"p4_conformal_validation", P4ConformalResult>> {
    const { execution, ...adapterInput } = input;
    if (execution.stage !== "p4_conformal_validation" ||
        execution.mappingId !== "actual-candidate-ids-v1" ||
        !Array.isArray(execution.observations) ||
        execution.observations.some(value => !value || typeof value !== "object" ||
            typeof (value as { actualCandidateId?: unknown }).actualCandidateId !== "string")) {
        throw new Error("Conformal validation requires canonical actual-candidate source-sequence observations.");
    }
    const artifact = await executeP4ConformalValidation({
        ...adapterInput,
        observations: execution.observations as readonly { readonly actualCandidateId: string }[]
    });
    return createArtifact(artifact.stage, input.preregistration, {
        ...(artifact.input as Record<string, unknown>),
        sourceProjectionConsumption: execution.sourceProjectionConsumption
    }, artifact.result);
}

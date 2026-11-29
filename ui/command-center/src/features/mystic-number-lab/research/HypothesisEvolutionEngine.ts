import type {
    GenericStructuralResearchContext,
    RegionalStructuralResearchContext
} from "./StructuralResearchContext";
import type {
    GenericEligibilityScope,
    RegionalEligibilityScope,
    ResearchWindowBoundary
} from "../validation/ResearchEligibility";

export const HYPOTHESIS_EVOLUTION_ENGINE_VERSION = "1.0.0" as const;

export type HypothesisDomain = "generic" | "regional";
export type HypothesisLifecycleState =
    | "proposed"
    | "measurement_ready"
    | "null_tested"
    | "walk_forward_tested"
    | "replicated"
    | "promoted"
    | "rejected"
    | "inconclusive"
    | "blocked"
    | "superseded";

export type HypothesisEvidenceKind =
    | "descriptive_measurement"
    | "null_test"
    | "walk_forward_test"
    | "replication"
    | "human_review";

export interface HypothesisStatisticDeclaration {
    readonly statisticId: string;
    readonly direction: "greater" | "less" | "two-sided";
}

export interface HypothesisSpecification {
    readonly hypothesisId: string;
    readonly version: string;
    readonly domain: HypothesisDomain;
    readonly scope: GenericEligibilityScope | RegionalEligibilityScope;
    readonly datasetIdentity: GenericStructuralResearchContext["datasetIdentity"] |
        RegionalStructuralResearchContext["datasetIdentity"];
    readonly window: ResearchWindowBoundary;
    readonly rationale: string;
    readonly primaryStatistic: HypothesisStatisticDeclaration;
    readonly measurementInputs: {
        readonly csiMethodId: string;
        readonly componentMethodIds: readonly string[];
    };
    readonly parameters: Readonly<Record<string, string | number | boolean | null>>;
    readonly nullModelProposal: string;
    readonly stoppingRule: string;
    readonly multiplicityFamily: string;
    readonly acceptanceCriteria: readonly string[];
    readonly falsificationCriteria: readonly string[];
}

export interface HypothesisEvidenceReference {
    readonly evidenceId: string;
    readonly kind: HypothesisEvidenceKind;
    readonly domain: HypothesisDomain;
    readonly datasetContentHash: string;
    readonly scopeId: string;
    readonly window: ResearchWindowBoundary;
    readonly methodId: string;
    readonly methodVersion: string;
    readonly evidenceHash: string;
}

export interface EvolvedHypothesis extends HypothesisSpecification {
    readonly lifecycleState: HypothesisLifecycleState;
    readonly evidence: readonly HypothesisEvidenceReference[];
    readonly lifecycleHistory: readonly {
        readonly state: HypothesisLifecycleState;
        readonly reason: string;
    }[];
}

export interface FalsificationLedgerEntry {
    readonly entryId: string;
    readonly hypothesisId: string;
    readonly hypothesisVersion: string;
    readonly recordedAt: string;
    readonly outcome: "rejected" | "inconclusive" | "blocked";
    readonly gate: "descriptive_review" | "null_test" | "walk_forward_test" | "replication" | "human_review";
    readonly summary: string;
    readonly evidenceIds: readonly string[];
}

const HASH_PATTERN = /^sha256:[a-f0-9]{64}$/i;

function requireText(value: string, field: string): void {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function cloneWindow(window: ResearchWindowBoundary): ResearchWindowBoundary {
    if (!window || window.unit !== "eligible-draws" ||
        !Number.isSafeInteger(window.startInclusive) ||
        !Number.isSafeInteger(window.endExclusive) ||
        window.startInclusive < 0 ||
        window.endExclusive <= window.startInclusive) {
        throw new Error("Hypothesis window must be a non-empty eligible-draw range.");
    }
    return { ...window };
}

function scopeIdFor(scope: GenericEligibilityScope | RegionalEligibilityScope): string {
    if (scope.domain === "generic") {
        return ["generic", scope.lotteryTypeId, scope.regionId, "v" + scope.definitionVersion].join(":");
    }
    return [
        "regional",
        scope.lotteryTypeId,
        scope.issuerId,
        scope.issuanceId,
        scope.regionId,
        scope.definitionVersion,
        scope.stationId,
        [...scope.tierIds].sort().join(",")
    ].join(":");
}

function cloneScope(scope: GenericEligibilityScope | RegionalEligibilityScope):
    GenericEligibilityScope | RegionalEligibilityScope {
    if (!scope || (scope.domain !== "generic" && scope.domain !== "regional")) {
        throw new Error("Hypothesis domain and scope are required.");
    }
    if (scope.domain === "generic") {
        requireText(scope.lotteryTypeId, "scope.lotteryTypeId");
        requireText(scope.regionId, "scope.regionId");
        requireText(scope.definitionVersion, "scope.definitionVersion");
        return { ...scope };
    }
    requireText(scope.lotteryTypeId, "scope.lotteryTypeId");
    requireText(scope.issuerId, "scope.issuerId");
    requireText(scope.issuanceId, "scope.issuanceId");
    requireText(scope.regionId, "scope.regionId");
    requireText(scope.definitionVersion, "scope.definitionVersion");
    requireText(scope.stationId, "scope.stationId");
    if (!Array.isArray(scope.tierIds) || scope.tierIds.length === 0 ||
        scope.tierIds.some(tier => typeof tier !== "string" || !tier.trim()) ||
        new Set(scope.tierIds).size !== scope.tierIds.length) {
        throw new Error("Regional hypothesis scope requires unique non-empty tier IDs.");
    }
    return { ...scope, tierIds: [...scope.tierIds] };
}

function cloneDatasetIdentity(
    identity: HypothesisSpecification["datasetIdentity"],
    scope: GenericEligibilityScope | RegionalEligibilityScope
): HypothesisSpecification["datasetIdentity"] {
    if (!identity) throw new Error("Hypothesis dataset identity is required.");
    requireText(identity.datasetVersion, "datasetIdentity.datasetVersion");
    if (!HASH_PATTERN.test(identity.contentHash) ||
        identity.lotteryTypeId !== scope.lotteryTypeId ||
        identity.regionId !== scope.regionId ||
        identity.definitionVersion !== scope.definitionVersion) {
        throw new Error("Hypothesis dataset identity does not match the declared scope.");
    }
    if (scope.domain === "generic") {
        if (!("drawCount" in identity) || identity.drawCount < 1) {
            throw new Error("Generic hypothesis dataset identity requires a positive draw count.");
        }
        return { ...identity };
    }
    if (!("issuerId" in identity) ||
        identity.issuerId !== scope.issuerId ||
        identity.issuanceId !== scope.issuanceId ||
        identity.stationId !== scope.stationId ||
        identity.drawCount < 1) {
        throw new Error("Regional hypothesis dataset identity does not match the declared scope.");
    }
    return { ...identity };
}

function cloneSpecification(specification: HypothesisSpecification): HypothesisSpecification {
    if (!specification || (specification.domain !== "generic" && specification.domain !== "regional")) {
        throw new Error("A valid hypothesis specification and domain are required.");
    }
    requireText(specification.hypothesisId, "hypothesisId");
    requireText(specification.version, "version");
    requireText(specification.rationale, "rationale");
    requireText(specification.primaryStatistic?.statisticId, "primaryStatistic.statisticId");
    requireText(specification.measurementInputs?.csiMethodId, "measurementInputs.csiMethodId");
    requireText(specification.nullModelProposal, "nullModelProposal");
    requireText(specification.stoppingRule, "stoppingRule");
    requireText(specification.multiplicityFamily, "multiplicityFamily");
    if (!["greater", "less", "two-sided"].includes(specification.primaryStatistic.direction)) {
        throw new Error("A valid primary statistic direction is required.");
    }
    if (!Array.isArray(specification.measurementInputs.componentMethodIds) ||
        specification.measurementInputs.componentMethodIds.length === 0 ||
        specification.measurementInputs.componentMethodIds.some(id => !id.trim())) {
        throw new Error("At least one predeclared component method ID is required.");
    }
    if (!Array.isArray(specification.acceptanceCriteria) || specification.acceptanceCriteria.length === 0 ||
        specification.acceptanceCriteria.some(item => typeof item !== "string" || !item.trim())) {
        throw new Error("Non-empty acceptance criteria are required.");
    }
    if (!Array.isArray(specification.falsificationCriteria) || specification.falsificationCriteria.length === 0 ||
        specification.falsificationCriteria.some(item => typeof item !== "string" || !item.trim())) {
        throw new Error("Non-empty falsification criteria are required.");
    }
    if (!specification.parameters || typeof specification.parameters !== "object" ||
        Array.isArray(specification.parameters)) {
        throw new Error("Hypothesis parameters must be a declared object.");
    }
    const scope = cloneScope(specification.scope);
    if (scope.domain !== specification.domain) throw new Error("Hypothesis domain does not match its scope.");
    const datasetIdentity = cloneDatasetIdentity(specification.datasetIdentity, scope);
    const window = cloneWindow(specification.window);
    if (window.endExclusive > datasetIdentity.drawCount) {
        throw new Error("Hypothesis window exceeds the dataset identity draw count.");
    }
    return {
        ...specification,
        scope,
        datasetIdentity,
        window,
        primaryStatistic: { ...specification.primaryStatistic },
        measurementInputs: {
            csiMethodId: specification.measurementInputs.csiMethodId,
            componentMethodIds: [...specification.measurementInputs.componentMethodIds]
        },
        parameters: { ...specification.parameters },
        acceptanceCriteria: [...specification.acceptanceCriteria],
        falsificationCriteria: [...specification.falsificationCriteria]
    };
}

function cloneEvidence(evidence: HypothesisEvidenceReference): HypothesisEvidenceReference {
    requireText(evidence.evidenceId, "evidenceId");
    requireText(evidence.methodId, "evidence.methodId");
    requireText(evidence.methodVersion, "evidence.methodVersion");
    requireText(evidence.scopeId, "evidence.scopeId");
    if (!HASH_PATTERN.test(evidence.datasetContentHash) || !HASH_PATTERN.test(evidence.evidenceHash)) {
        throw new Error("Evidence dataset and evidence hashes must use SHA-256 format.");
    }
    if (evidence.domain !== "generic" && evidence.domain !== "regional") {
        throw new Error("Evidence domain is invalid.");
    }
    return { ...evidence, window: cloneWindow(evidence.window) };
}

export function registerProposedHypothesis(
    specification: HypothesisSpecification,
    existing: readonly EvolvedHypothesis[] = []
): EvolvedHypothesis {
    const cloned = cloneSpecification(specification);
    if (existing.some(item => item.hypothesisId === cloned.hypothesisId)) {
        throw new Error("Duplicate hypothesis ID; register a new explicit version or identity instead of replacing history.");
    }
    return {
        ...cloned,
        lifecycleState: "proposed",
        evidence: [],
        lifecycleHistory: [{ state: "proposed", reason: "Human-authored preregistered specification." }]
    };
}

export function attachDescriptiveMeasurementEvidence(
    hypothesis: EvolvedHypothesis,
    evidence: HypothesisEvidenceReference
): EvolvedHypothesis {
    if (!hypothesis || hypothesis.lifecycleState !== "proposed") {
        throw new Error("P3 descriptive evidence can only advance a proposed hypothesis to measurement_ready.");
    }
    const clonedEvidence = cloneEvidence(evidence);
    if (clonedEvidence.kind !== "descriptive_measurement") {
        throw new Error("P3 accepts descriptive measurement evidence only; inferential evidence belongs to a separate phase.");
    }
    if (clonedEvidence.domain !== hypothesis.domain) throw new Error("Evidence domain does not match the hypothesis.");
    if (clonedEvidence.datasetContentHash !== hypothesis.datasetIdentity.contentHash) {
        throw new Error("Evidence dataset identity does not match the hypothesis.");
    }
    if (clonedEvidence.scopeId !== scopeIdFor(hypothesis.scope)) throw new Error("Evidence scope does not match the hypothesis.");
    if (clonedEvidence.window.unit !== hypothesis.window.unit ||
        clonedEvidence.window.startInclusive !== hypothesis.window.startInclusive ||
        clonedEvidence.window.endExclusive !== hypothesis.window.endExclusive) {
        throw new Error("Evidence window does not match the hypothesis.");
    }
    if (clonedEvidence.methodId !== hypothesis.measurementInputs.csiMethodId) {
        throw new Error("Evidence method does not match the preregistered CSI method.");
    }
    return {
        ...hypothesis,
        evidence: [...hypothesis.evidence, clonedEvidence],
        lifecycleState: "measurement_ready",
        lifecycleHistory: [...hypothesis.lifecycleHistory, {
            state: "measurement_ready",
            reason: "Matching descriptive measurement evidence attached; no inferential gate is implied."
        }]
    };
}

/**
 * P3 cannot enter inferential or promotion states. Terminal outcomes require
 * an explicit human decision record and preserve the earlier lifecycle history.
 */
export function transitionHypothesisLifecycle(
    hypothesis: EvolvedHypothesis,
    nextState: HypothesisLifecycleState,
    decision?: { readonly reason: string; readonly humanApproved: boolean }
): EvolvedHypothesis {
    if (nextState === "null_tested" || nextState === "walk_forward_tested" ||
        nextState === "replicated" || nextState === "promoted") {
        throw new Error("Inferential gates and promotion belong to separate phases; promotion requires human approval after all preregistered gates.");
    }
    if (nextState === "proposed" || nextState === "measurement_ready") {
        throw new Error("Lifecycle states cannot be reset or entered without their dedicated registration/evidence operation.");
    }
    if (!decision || decision.humanApproved !== true) {
        throw new Error("A human-approved decision record is required for terminal lifecycle transitions.");
    }
    requireText(decision.reason, "decision.reason");
    if (!["rejected", "inconclusive", "blocked", "superseded"].includes(nextState)) {
        throw new Error("Unsupported P3 lifecycle transition.");
    }
    return {
        ...hypothesis,
        lifecycleState: nextState,
        lifecycleHistory: [...hypothesis.lifecycleHistory, { state: nextState, reason: decision.reason }]
    };
}

export function appendFalsificationLedgerEntry(
    ledger: readonly FalsificationLedgerEntry[],
    entry: FalsificationLedgerEntry
): readonly FalsificationLedgerEntry[] {
    if (!Array.isArray(ledger)) throw new Error("Falsification ledger must be an array.");
    requireText(entry.entryId, "entryId");
    requireText(entry.hypothesisId, "hypothesisId");
    requireText(entry.hypothesisVersion, "hypothesisVersion");
    requireText(entry.recordedAt, "recordedAt");
    requireText(entry.summary, "summary");
    if (!Number.isFinite(Date.parse(entry.recordedAt))) throw new Error("Ledger recordedAt must be a valid timestamp.");
    if (!["rejected", "inconclusive", "blocked"].includes(entry.outcome)) {
        throw new Error("Falsification ledger outcome must preserve a negative, inconclusive or blocked result.");
    }
    if (!Array.isArray(entry.evidenceIds) ||
        entry.evidenceIds.some(id => typeof id !== "string" || !id.trim())) {
        throw new Error("Ledger evidence IDs must be valid strings.");
    }
    if (ledger.some(item => item.entryId === entry.entryId)) {
        throw new Error("Duplicate ledger entry ID; append-only history cannot be overwritten.");
    }
    return [...ledger.map(item => ({ ...item, evidenceIds: [...item.evidenceIds] })),
        { ...entry, evidenceIds: [...entry.evidenceIds] }];
}

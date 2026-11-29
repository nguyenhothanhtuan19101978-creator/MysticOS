import { describe, expect, it } from "vitest";
import {
    appendFalsificationLedgerEntry,
    attachDescriptiveMeasurementEvidence,
    registerProposedHypothesis,
    transitionHypothesisLifecycle,
    type HypothesisEvidenceReference,
    type HypothesisSpecification,
    type FalsificationLedgerEntry
} from "./HypothesisEvolutionEngine";

const datasetContentHash = "sha256:" + "a".repeat(64);
const scope = {
    domain: "generic" as const,
    lotteryTypeId: "lotto",
    regionId: "north",
    definitionVersion: "1"
};
const datasetIdentity = {
    datasetVersion: "dataset-v1",
    lotteryTypeId: "lotto",
    regionId: "north",
    definitionVersion: "1",
    drawCount: 3,
    contentHash: datasetContentHash
};
const window = { unit: "eligible-draws" as const, startInclusive: 0, endExclusive: 3 };
const specification: HypothesisSpecification = {
    hypothesisId: "hypothesis-entropy-graph-001",
    version: "1.0.0",
    domain: "generic",
    scope,
    datasetIdentity,
    window,
    rationale: "Test a preregistered structural relationship without claiming prediction.",
    primaryStatistic: { statisticId: "composite-structural-index-v1", direction: "greater" },
    measurementInputs: {
        csiMethodId: "composite-structural-index-v1",
        componentMethodIds: ["empirical-shannon-entropy", "same-draw-undirected-weighted-cooccurrence"]
    },
    parameters: { blockLength: 2, scale: "draw" },
    nullModelProposal: "A matched permutation null to be specified and validated in P4.",
    stoppingRule: "Stop after the preregistered evaluation window is exhausted.",
    multiplicityFamily: "structural-hypotheses-v1",
    acceptanceCriteria: ["Predeclared effect direction is stable across the full evaluation window."],
    falsificationCriteria: ["The primary statistic does not meet the predeclared direction."]
};

const descriptiveEvidence: HypothesisEvidenceReference = {
    evidenceId: "evidence-descriptive-001",
    kind: "descriptive_measurement",
    domain: "generic",
    datasetContentHash,
    scopeId: "generic:lotto:north:v1",
    window,
    methodId: "composite-structural-index-v1",
    methodVersion: "1.0.0",
    evidenceHash: "sha256:" + "b".repeat(64)
};

const ledgerEntry: FalsificationLedgerEntry = {
    entryId: "ledger-001",
    hypothesisId: specification.hypothesisId,
    hypothesisVersion: specification.version,
    recordedAt: "2026-11-29T03:00:00.000Z",
    outcome: "inconclusive",
    gate: "descriptive_review",
    summary: "The descriptive evidence is insufficient to support or reject the hypothesis.",
    evidenceIds: [descriptiveEvidence.evidenceId]
};

describe("HypothesisEvolutionEngine P3 contracts", () => {
    it("registers a proposed hypothesis with a stable identity and preregistered specification", () => {
        const registered = registerProposedHypothesis(specification);
        expect(registered).toMatchObject({
            hypothesisId: specification.hypothesisId,
            version: "1.0.0",
            lifecycleState: "proposed",
            domain: "generic",
            datasetIdentity,
            window,
            evidence: []
        });
    });

    it("rejects duplicate hypothesis IDs rather than silently replacing a version", () => {
        const existing = registerProposedHypothesis(specification);
        expect(() => registerProposedHypothesis(specification, [existing])).toThrow(/duplicate.*hypothesis/i);
    });

    it("rejects incomplete preregistration metadata", () => {
        expect(() => registerProposedHypothesis({
            ...specification,
            rationale: " "
        })).toThrow(/rationale/i);
        expect(() => registerProposedHypothesis({
            ...specification,
            acceptanceCriteria: []
        })).toThrow(/acceptance/i);
    });

    it("rejects a dataset identity that does not match the declared scope", () => {
        expect(() => registerProposedHypothesis({
            ...specification,
            datasetIdentity: { ...datasetIdentity, regionId: "south" }
        })).toThrow(/dataset identity.*scope|scope.*dataset identity/i);
    });

    it("attaches matching descriptive evidence and advances only to measurement_ready", () => {
        const registered = registerProposedHypothesis(specification);
        const measured = attachDescriptiveMeasurementEvidence(registered, descriptiveEvidence);
        expect(measured.lifecycleState).toBe("measurement_ready");
        expect(measured.evidence).toEqual([descriptiveEvidence]);
    });

    it("rejects evidence with a different dataset, scope, domain or window", () => {
        const registered = registerProposedHypothesis(specification);
        expect(() => attachDescriptiveMeasurementEvidence(registered, {
            ...descriptiveEvidence,
            datasetContentHash: "sha256:" + "c".repeat(64)
        })).toThrow(/dataset/i);
        expect(() => attachDescriptiveMeasurementEvidence(registered, {
            ...descriptiveEvidence,
            scopeId: "generic:lotto:south:v1"
        })).toThrow(/scope/i);
        expect(() => attachDescriptiveMeasurementEvidence(registered, {
            ...descriptiveEvidence,
            window: { ...window, endExclusive: 2 }
        })).toThrow(/window/i);
    });

    it("rejects inferential evidence in P3", () => {
        const registered = registerProposedHypothesis(specification);
        expect(() => attachDescriptiveMeasurementEvidence(registered, {
            ...descriptiveEvidence,
            kind: "null_test" as HypothesisEvidenceReference["kind"]
        })).toThrow(/P3|descriptive/i);
    });

    it("does not allow skipped or inferential lifecycle gates in P3", () => {
        const registered = registerProposedHypothesis(specification);
        expect(() => transitionHypothesisLifecycle(registered, "null_tested")).toThrow(/P3|separate phase/i);
        expect(() => transitionHypothesisLifecycle(registered, "promoted")).toThrow(/human|promotion|P3/i);
    });

    it("copies specification and evidence without mutating caller-owned objects", () => {
        const registered = registerProposedHypothesis(specification);
        const measured = attachDescriptiveMeasurementEvidence(registered, descriptiveEvidence);
        expect(measured.scope).not.toBe(specification.scope);
        expect(measured.evidence[0]).not.toBe(descriptiveEvidence);
        expect(specification.scope).toBe(scope);
        expect(registered.evidence).toHaveLength(0);
    });

    it("appends negative and inconclusive ledger entries without deleting prior evidence", () => {
        const first = appendFalsificationLedgerEntry([], ledgerEntry);
        const second = appendFalsificationLedgerEntry(first, {
            ...ledgerEntry,
            entryId: "ledger-002",
            outcome: "rejected",
            gate: "descriptive_review",
            summary: "The preregistered descriptive criterion was not met."
        });
        expect(first).toHaveLength(1);
        expect(second).toHaveLength(2);
        expect(second.map(entry => entry.outcome)).toEqual(["inconclusive", "rejected"]);
    });

    it("rejects duplicate ledger entry IDs and does not mutate the existing ledger", () => {
        const first = appendFalsificationLedgerEntry([], ledgerEntry);
        expect(() => appendFalsificationLedgerEntry(first, ledgerEntry)).toThrow(/duplicate.*entry/i);
        expect(first).toHaveLength(1);
    });
});

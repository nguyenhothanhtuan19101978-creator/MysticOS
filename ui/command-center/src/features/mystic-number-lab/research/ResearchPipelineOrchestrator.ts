import type { ConsensusBatchResult } from "../ingestion/CrossSourceConsensusGate";
import {
    getP3ResearchScopeId,
    validateP3MeasurementAdapterBundle,
    type P3MeasurementAdapter,
    type P3MeasurementProvenance,
    type P3MeasurementAdapterBundle,
    type P3MeasurementContext
} from "./P3MeasurementAdapterContract";
import { buildConsensusTierSeries } from "./ConsensusTierSeries";
import type { P4CanonicalSourceProjection } from "./P4SourceProjection";

export interface ResearchPipelineDataset {
    readonly datasetId: string;
    readonly contentHash: string;
    readonly consensus: ConsensusBatchResult;
}

export type ResearchPipelineContext = P3MeasurementContext;
export type P3MeasurementBundle = P3MeasurementAdapterBundle;

export interface ValidationStageEvidence {
    readonly passed: boolean;
    readonly artifact: unknown;
    /** Dataset, research scope and observation window validated by this stage. */
    readonly provenance: P3MeasurementProvenance;
    readonly limitations?: readonly string[];
}

export interface ResearchPipelineAdapters {
    readonly buildContext: (dataset: ResearchPipelineDataset) =>
        ResearchPipelineContext | Promise<ResearchPipelineContext>;
    readonly runP3Measurements: P3MeasurementAdapter["run"];
    readonly runNullValidation: (
        dataset: ResearchPipelineDataset,
        context: ResearchPipelineContext,
        measurements: P3MeasurementBundle,
        sourceProjection?: P4CanonicalSourceProjection
    ) => ValidationStageEvidence | Promise<ValidationStageEvidence>;
    readonly runWalkForwardValidation: (
        dataset: ResearchPipelineDataset,
        context: ResearchPipelineContext,
        measurements: P3MeasurementBundle,
        nullEvidence: ValidationStageEvidence,
        sourceProjection?: P4CanonicalSourceProjection
    ) => ValidationStageEvidence | Promise<ValidationStageEvidence>;
    readonly runConformalValidation: (
        dataset: ResearchPipelineDataset,
        context: ResearchPipelineContext,
        measurements: P3MeasurementBundle,
        nullEvidence: ValidationStageEvidence,
        walkForwardEvidence: ValidationStageEvidence,
        sourceProjection?: P4CanonicalSourceProjection
    ) => ValidationStageEvidence | Promise<ValidationStageEvidence>;
}

export type ResearchEvidenceLevel =
    | "none"
    | "raw_measurement"
    | "null_tested"
    | "walk_forward_validated"
    | "conformal_validated";

export interface ResearchPipelineResult {
    readonly datasetId: string;
    readonly datasetContentHash: string;
    readonly status: "blocked" | "partial" | "completed";
    readonly evidenceLevel: ResearchEvidenceLevel;
    readonly measurements: P3MeasurementBundle | null;
    readonly validation: {
        readonly null: ValidationStageEvidence | null;
        readonly walkForward: ValidationStageEvidence | null;
        readonly conformal: ValidationStageEvidence | null;
    };
    readonly blockingQuarantineIds: readonly string[];
    readonly limitations: readonly string[];
}

function assertNonBlank(value: unknown, field: string): asserts value is string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new Error(field + " must be a non-empty string.");
    }
}

function assertDataset(dataset: ResearchPipelineDataset): void {
    if (!dataset || typeof dataset !== "object") {
        throw new Error("A validated research dataset is required.");
    }
    assertNonBlank(dataset.datasetId, "datasetId");
    assertNonBlank(dataset.contentHash, "dataset content hash");
    if (!/^sha256:[a-f0-9]{64}$/i.test(dataset.contentHash)) {
        throw new Error("Dataset content hash must be a SHA-256 digest.");
    }
    if (!dataset.consensus || !Array.isArray(dataset.consensus.validatedDraws) ||
        !Array.isArray(dataset.consensus.quarantinedDraws) || !dataset.consensus.summary) {
        throw new Error("A complete consensus batch result is required.");
    }
}

function quarantineIds(dataset: ResearchPipelineDataset): string[] {
    return dataset.consensus.quarantinedDraws.map(item => item.drawId);
}

function isCleanConsensus(dataset: ResearchPipelineDataset): boolean {
    const { summary, validatedDraws, quarantinedDraws } = dataset.consensus;
    return quarantinedDraws.length === 0 &&
        summary.evaluatedDrawCount > 0 &&
        summary.validatedDrawCount === summary.evaluatedDrawCount &&
        validatedDraws.length === summary.evaluatedDrawCount &&
        summary.pendingDrawCount === 0 &&
        summary.disputedDrawCount === 0;
}

export function validateValidationStageEvidence(
    evidence: ValidationStageEvidence,
    stage: string,
    context: ResearchPipelineContext
): ValidationStageEvidence {
    if (!evidence || typeof evidence !== "object" || typeof evidence.passed !== "boolean") {
        throw new Error(stage + " adapter must return explicit pass/fail evidence.");
    }
    const provenance = evidence.provenance;
    if (!provenance ||
        provenance.datasetContentHash !== context.datasetIdentity.contentHash ||
        provenance.scopeId !== getP3ResearchScopeId(context) ||
        provenance.window?.unit !== context.window.unit ||
        provenance.window?.startInclusive !== context.window.startInclusive ||
        provenance.window?.endExclusive !== context.window.endExclusive) {
        throw new Error(stage + " provenance does not match the validated dataset, research scope and observation window.");
    }
    return evidence;
}

export class ResearchPipelineOrchestrator {
    /**
     * Coordinates injected, versioned research adapters. It does not implement
     * or alter P3/P4 mathematics; each adapter remains responsible for invoking
     * the approved method and returning its provenance-bearing artifact.
     */
    static async run(
        dataset: ResearchPipelineDataset,
        adapters: ResearchPipelineAdapters
    ): Promise<ResearchPipelineResult> {
        assertDataset(dataset);
        if (!isCleanConsensus(dataset)) {
            return {
                datasetId: dataset.datasetId,
                datasetContentHash: dataset.contentHash,
                status: "blocked",
                evidenceLevel: "none",
                measurements: null,
                validation: { null: null, walkForward: null, conformal: null },
                blockingQuarantineIds: quarantineIds(dataset),
                limitations: ["Research execution is blocked unless every draw in the consensus batch is validated."]
            };
        }

        if (!adapters || typeof adapters.buildContext !== "function" ||
            typeof adapters.runP3Measurements !== "function" ||
            typeof adapters.runNullValidation !== "function" ||
            typeof adapters.runWalkForwardValidation !== "function" ||
            typeof adapters.runConformalValidation !== "function") {
            throw new Error("All Research Pipeline adapters must be supplied.");
        }

        const context = await adapters.buildContext(dataset);
        if (!context || context.datasetIdentity?.contentHash !== dataset.contentHash) {
            throw new Error("Research context dataset identity does not match the validated dataset identity.");
        }

        const tierSeries = buildConsensusTierSeries(dataset);
        const measurements = await adapters.runP3Measurements({ dataset, context, tierSeries });
        validateP3MeasurementAdapterBundle({
            bundle: measurements,
            dataset,
            context,
            tierSeries
        });

        const nullEvidence = await adapters.runNullValidation(dataset, context, measurements);
        validateValidationStageEvidence(nullEvidence, "Null validation", context);
        if (!nullEvidence.passed) {
            return {
                datasetId: dataset.datasetId,
                datasetContentHash: dataset.contentHash,
                status: "partial",
                evidenceLevel: "raw_measurement",
                measurements,
                validation: { null: nullEvidence, walkForward: null, conformal: null },
                blockingQuarantineIds: [],
                limitations: ["Null validation did not pass; downstream validation stages were not executed."]
            };
        }

        const walkForwardEvidence = await adapters.runWalkForwardValidation(
            dataset, context, measurements, nullEvidence
        );
        validateValidationStageEvidence(walkForwardEvidence, "Walk-forward validation", context);
        if (!walkForwardEvidence.passed) {
            return {
                datasetId: dataset.datasetId,
                datasetContentHash: dataset.contentHash,
                status: "partial",
                evidenceLevel: "null_tested",
                measurements,
                validation: { null: nullEvidence, walkForward: walkForwardEvidence, conformal: null },
                blockingQuarantineIds: [],
                limitations: ["Walk-forward validation did not pass; conformal validation was not executed."]
            };
        }

        const conformalEvidence = await adapters.runConformalValidation(
            dataset, context, measurements, nullEvidence, walkForwardEvidence
        );
        validateValidationStageEvidence(conformalEvidence, "Conformal validation", context);
        if (!conformalEvidence.passed) {
            return {
                datasetId: dataset.datasetId,
                datasetContentHash: dataset.contentHash,
                status: "partial",
                evidenceLevel: "walk_forward_validated",
                measurements,
                validation: {
                    null: nullEvidence,
                    walkForward: walkForwardEvidence,
                    conformal: conformalEvidence
                },
                blockingQuarantineIds: [],
                limitations: ["Conformal validation did not pass; the pipeline remains partially validated."]
            };
        }

        return {
            datasetId: dataset.datasetId,
            datasetContentHash: dataset.contentHash,
            status: "completed",
            evidenceLevel: "conformal_validated",
            measurements,
            validation: {
                null: nullEvidence,
                walkForward: walkForwardEvidence,
                conformal: conformalEvidence
            },
            blockingQuarantineIds: [],
            limitations: [
                "Evidence classification records the supplied adapter outcomes; it is not independent replication or automatic hypothesis promotion.",
                "Adapters must retain method versions, configuration, seeds, window provenance and artifact hashes in the experiment record."
            ]
        };
    }
}

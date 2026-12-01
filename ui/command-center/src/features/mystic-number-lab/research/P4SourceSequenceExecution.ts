import { hashExperimentSnapshotPayload } from "./ImmutableSnapshotStore";
import type { P4CanonicalSourceProjection, P4SourceSequence } from "./P4SourceProjection";

export type P4SourceSequenceStage =
    | "p4_null_validation"
    | "p4_walk_forward_validation"
    | "p4_conformal_validation";

export interface P4SourceSequenceSelection {
    readonly stationId: string;
    readonly tierId: string;
    readonly withinDrawPosition: number;
}

export interface P4SourceSequenceExecution {
    readonly schemaVersion: 1;
    readonly stage: P4SourceSequenceStage;
    readonly mappingId: "categorical-values-v1" | "dated-categorical-values-v1" | "actual-candidate-ids-v1";
    readonly selection: P4SourceSequenceSelection;
    readonly sourceSequenceHash: string;
    readonly observationsHash: string;
    readonly executionContractHash: string;
    readonly sourceProjectionConsumption: Readonly<{
        readonly schemaVersion: 1;
        readonly mappingId: P4SourceSequenceExecution["mappingId"];
        readonly sourceObservationHash: string;
        readonly sourceSequenceHash: string;
        readonly observationsHash: string;
        readonly executionContractHash: string;
    }>;
    readonly observations: readonly unknown[];
}

export function mapP4SourceSequenceObservations(
    stage: P4SourceSequenceStage,
    sequence: P4SourceSequence
): readonly unknown[] {
    const observations = sequence.observations.map(observation => {
        if (stage === "p4_null_validation") return observation.value;
        if (stage === "p4_walk_forward_validation") {
            return Object.freeze({ observedAt: observation.drawDate, value: observation.value });
        }
        return Object.freeze({ actualCandidateId: observation.value });
    });
    return Object.freeze(observations);
}

/**
 * Creates the only supported stage-specific observation projection from a
 * preregistered tier-position sequence. Executors should pass these observations
 * directly to the corresponding P4 validation adapter and retain the receipt.
 */
export async function createP4SourceSequenceExecution(input: {
    readonly stage: P4SourceSequenceStage;
    readonly projection: P4CanonicalSourceProjection;
    readonly selection: P4SourceSequenceSelection;
}): Promise<P4SourceSequenceExecution> {
    const { stage, projection, selection } = input;
    if (!selection || typeof selection.stationId !== "string" || !selection.stationId.trim() ||
        typeof selection.tierId !== "string" || !selection.tierId.trim() ||
        !Number.isSafeInteger(selection.withinDrawPosition) || selection.withinDrawPosition < 0) {
        throw new Error("P4 source-sequence execution requires a valid preregistered station/tier/position selection.");
    }
    const sequence = projection.sequences.find(candidate =>
        candidate.stationId === selection.stationId &&
        candidate.tierId === selection.tierId &&
        candidate.withinDrawPosition === selection.withinDrawPosition
    );
    if (!sequence) throw new Error("The preregistered source sequence is absent from the canonical projection.");
    if (sequence.observationCount !== sequence.observations.length ||
        sequence.observations.some((observation, index) =>
            observation.sequenceIndex !== index || typeof observation.value !== "string")) {
        throw new Error("Canonical source sequence ordering or cardinality is invalid.");
    }
    const mappingId: P4SourceSequenceExecution["mappingId"] = stage === "p4_null_validation"
        ? "categorical-values-v1"
        : stage === "p4_walk_forward_validation"
            ? "dated-categorical-values-v1"
            : "actual-candidate-ids-v1";
    const observations = mapP4SourceSequenceObservations(stage, sequence);
    const sourceSequenceHash = await hashExperimentSnapshotPayload(sequence);
    const observationsHash = await hashExperimentSnapshotPayload(observations);
    const contract = {
        schemaVersion: 1 as const,
        stage,
        mappingId,
        selection: Object.freeze({ ...selection }),
        sourceSequenceHash,
        observationsHash
    };
    const executionContractHash = await hashExperimentSnapshotPayload(contract);
    const sourceProjectionConsumption = Object.freeze({
        schemaVersion: 1 as const,
        mappingId,
        sourceObservationHash: observationsHash,
        sourceSequenceHash,
        observationsHash,
        executionContractHash
    });
    return Object.freeze({
        ...contract,
        executionContractHash,
        sourceProjectionConsumption,
        observations
    });
}

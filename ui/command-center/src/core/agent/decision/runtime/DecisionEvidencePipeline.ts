import type {
    DecisionEvidence
} from "../contract";

export interface DecisionEvidencePipeline {

    collect(
        decisionId: string
    ): Promise<DecisionEvidence[]>;

}
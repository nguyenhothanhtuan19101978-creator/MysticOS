import type {
    DecisionEvidence
} from "../contract";

export interface DecisionEvidenceAdapter {

    collect(
        decisionId: string
    ): Promise<DecisionEvidence[]>;


    validate(
        evidence: DecisionEvidence
    ): Promise<boolean>;

}
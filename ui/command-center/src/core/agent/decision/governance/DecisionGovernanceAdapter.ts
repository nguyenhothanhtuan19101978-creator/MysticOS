import type {
    DecisionGovernance
} from "../contract";

export interface DecisionGovernanceAdapter {

    evaluate(
        decisionId: string
    ): Promise<DecisionGovernance>;

}
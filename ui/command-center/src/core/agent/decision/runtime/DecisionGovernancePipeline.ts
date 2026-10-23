import type {
    DecisionGovernance
} from "../contract";

export interface DecisionGovernancePipeline {

    evaluate(
        decisionId: string
    ): Promise<DecisionGovernance>;

}
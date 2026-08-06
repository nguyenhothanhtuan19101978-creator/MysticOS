import type {
    DecisionContext
} from "../contract";

export interface DecisionContextAdapter {

    resolve(
        decisionId: string
    ): Promise<DecisionContext>;

}
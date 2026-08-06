import type {
    DecisionResult
} from "../contract";

export interface DecisionProducer {

    produce(
        decisionId: string
    ): Promise<DecisionResult>;

}
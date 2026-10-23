import type {
    DecisionRequest,
    DecisionResult
} from "../contract";

export interface DecisionRuntime {

    decide(
        request: DecisionRequest
    ): Promise<DecisionResult>;

}
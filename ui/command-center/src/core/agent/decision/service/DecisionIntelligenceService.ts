import type {
    DecisionRequest,
    DecisionResult
} from "../contract";

export interface DecisionIntelligenceService {

    decide(
        request: DecisionRequest
    ): Promise<DecisionResult>;

}
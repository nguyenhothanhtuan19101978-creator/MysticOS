import type {
    DecisionRequest,
    DecisionResult
} from "../../agent/decision/contract";

import type {
    DecisionIntelligenceService
} from "../../agent/decision/service/DecisionIntelligenceService";

import {
    DecisionIntelligenceServiceImpl
} from "../../agent/decision/service/DecisionIntelligenceServiceImpl";

export class CivilizationStrategicPlanningDecisionRuntimeAdapter {

    private readonly decisionService:
        DecisionIntelligenceService;

    constructor(
        decisionService:
            DecisionIntelligenceService =
            new DecisionIntelligenceServiceImpl()
    ) {
        this.decisionService =
            decisionService;
    }

    async execute(
        request: DecisionRequest
    ): Promise<DecisionResult> {

        return this.decisionService.decide(
            request
        );
    }
}

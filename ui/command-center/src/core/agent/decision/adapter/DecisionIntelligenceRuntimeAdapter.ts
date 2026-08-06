import type {
    DecisionIntelligenceService
} from "../service/DecisionIntelligenceService";

export class DecisionIntelligenceRuntimeAdapter {

    private readonly service:
        DecisionIntelligenceService;

    constructor(
        service: DecisionIntelligenceService
    ) {

        this.service =
            service;

    }

    observe() {

        return {

            status:
                "AVAILABLE",

            observation:
                "Decision runtime active"

        };

    }

}
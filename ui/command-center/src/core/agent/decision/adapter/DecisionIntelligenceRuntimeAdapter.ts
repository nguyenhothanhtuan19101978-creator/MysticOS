import type {
    DecisionIntelligenceService
} from "../service/DecisionIntelligenceService";


export class DecisionIntelligenceRuntimeAdapter {

    private readonly service:
        DecisionIntelligenceService;


    constructor(
        service: DecisionIntelligenceService
    ) {

        this.service = service;

    }


    observe():
        unknown {

        return this.service;

    }

}
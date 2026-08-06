import type {
    DecisionIntelligenceService
} from "../service/DecisionIntelligenceService";


export class DecisionIntelligenceRuntimeAdapter {


    constructor(
        private readonly service:
            DecisionIntelligenceService
    ) {}


    observe():
        unknown {

        return this.service;

    }


}
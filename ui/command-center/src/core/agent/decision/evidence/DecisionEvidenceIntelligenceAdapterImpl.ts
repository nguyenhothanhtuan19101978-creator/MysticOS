import type {
    DecisionEvidenceIntelligenceContract
} from "./DecisionEvidenceIntelligenceContract";

import type {
    DecisionEvidenceIntelligenceAdapter
} from "./DecisionEvidenceIntelligenceAdapter";

import type {
    DecisionEvidenceIntelligenceService
} from "./DecisionEvidenceIntelligenceService";


export class DecisionEvidenceIntelligenceAdapterImpl
    implements DecisionEvidenceIntelligenceAdapter {


    private readonly service:
        DecisionEvidenceIntelligenceService;


    constructor(
        service:
            DecisionEvidenceIntelligenceService
    ) {

        this.service = service;

    }


    adapt():
        DecisionEvidenceIntelligenceContract {


        return this.service.observeEvidence();


    }


}

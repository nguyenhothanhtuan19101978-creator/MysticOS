import type {
    DecisionEvidenceIntelligenceAdapter
} from "./DecisionEvidenceIntelligenceAdapter";

import type {
    DecisionEvidenceIntelligenceService
} from "./DecisionEvidenceIntelligenceService";

import {
    DecisionEvidenceIntelligenceAdapterImpl
} from "./DecisionEvidenceIntelligenceAdapterImpl";


export class DecisionEvidenceIntelligenceAdapterFactory {


    static create(
        service:
            DecisionEvidenceIntelligenceService
    ):
        DecisionEvidenceIntelligenceAdapter {


        return new DecisionEvidenceIntelligenceAdapterImpl(
            service
        );


    }


}
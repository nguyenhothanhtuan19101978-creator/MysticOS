import type {
    DecisionEvidenceIntelligenceService
} from "./DecisionEvidenceIntelligenceService";

import {
    DecisionEvidenceIntelligenceServiceImpl
} from "./DecisionEvidenceIntelligenceServiceImpl";


export class DecisionEvidenceIntelligenceServiceFactory {


    static create():
        DecisionEvidenceIntelligenceService {


        return new DecisionEvidenceIntelligenceServiceImpl();


    }


}

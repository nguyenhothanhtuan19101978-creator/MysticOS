import type {
    DecisionEvidenceIntelligenceContract
} from "./DecisionEvidenceIntelligenceContract";

import type {
    DecisionEvidenceIntelligenceService
} from "./DecisionEvidenceIntelligenceService";


export class DecisionEvidenceIntelligenceServiceImpl
    implements DecisionEvidenceIntelligenceService {


    observeEvidence():
        DecisionEvidenceIntelligenceContract {


        return {

            module:
                "DECISION_EVIDENCE_INTELLIGENCE",

            evidenceId:
                "EVIDENCE_OBSERVATION",

            decisionId:
                "DECISION_RUNTIME",

            confidence:
                1,

            traceable:
                true,

            observedAt:
                Date.now()

        };


    }


}

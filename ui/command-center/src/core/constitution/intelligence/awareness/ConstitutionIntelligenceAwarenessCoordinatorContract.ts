import type {

    ConstitutionIntelligenceAwarenessRecord

} from "./ConstitutionIntelligenceAwarenessContract";


import type {

    ConstitutionIntelligenceAwarenessEvidence

} from "./ConstitutionIntelligenceAwarenessEvidenceContract";



export interface ConstitutionIntelligenceAwarenessCoordinatorResult {


    awareness:

        ConstitutionIntelligenceAwarenessRecord;


    evidence:

        ConstitutionIntelligenceAwarenessEvidence;


    generatedAt:

        number;

}
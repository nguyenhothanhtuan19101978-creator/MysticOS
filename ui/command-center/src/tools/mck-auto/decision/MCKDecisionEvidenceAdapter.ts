import type {
    MCKDecisionResult
} from "./MCKDecisionIntelligenceContract";



export interface MCKDecisionEvidence {


    action:
        string;


    confidence:
        number;


    score:
        number;


    timestamp:
        number;

}



export class MCKDecisionEvidenceAdapter {



    create(

        result:
            MCKDecisionResult

    ):
        MCKDecisionEvidence {


        return {


            action:
                result.action,


            confidence:
                result.confidence,


            score:
                result.score,


            timestamp:
                Date.now()


        };


    }


}
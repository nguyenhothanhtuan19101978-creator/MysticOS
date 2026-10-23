import type {
    MCKIntelligenceResult
} from "./MCKIntelligenceContract";



export interface MCKCoordinatorEvidence {


    decision:
        string;


    confidence:
        number;


    timestamp:
        number;

}



export class MCKCoordinatorEvidenceBridge {



    create(

        result:
            MCKIntelligenceResult

    ):
        MCKCoordinatorEvidence {


        return {


            decision:
                result.decision,


            confidence:
                result.confidence,


            timestamp:
                Date.now()

        };


    }


}
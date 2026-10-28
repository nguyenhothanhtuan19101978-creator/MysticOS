import type {
    MCKOptimizationResult
} from "./MCKOptimizationContract";



export interface MCKOptimizationEvidence {


    action:
        string;


    score:
        number;


    recommendation:
        string;


    timestamp:
        number;

}



export class MCKOptimizationEvidenceAdapter {



    create(

        result:
            MCKOptimizationResult

    ):
        MCKOptimizationEvidence {


        return {


            action:
                result.action,


            score:
                result.improvementScore,


            recommendation:
                result.recommendation,


            timestamp:
                Date.now()

        };

    }


}
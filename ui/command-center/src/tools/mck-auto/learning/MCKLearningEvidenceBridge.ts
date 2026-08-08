import type {
    MCKLearningInsight
} from "./MCKLearningIntelligenceEngine";



export interface MCKLearningEvidence {


    adjustment:
        number;


    recommendation:
        string;


    timestamp:
        number;

}



export class MCKLearningEvidenceBridge {



    create(

        insight:
            MCKLearningInsight

    ):
        MCKLearningEvidence {


        return {


            adjustment:
                insight.confidenceAdjustment,


            recommendation:
                insight.recommendation,


            timestamp:
                Date.now()


        };

    }


}
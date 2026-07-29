import type {

    DecisionConfidence

}

from "./DecisionConfidence";





export class DecisionConfidenceAnalyzer {



    analyze(

        score:number

    ):

    DecisionConfidence {



        const confidence = score;



        const risk =

            1 - confidence;



        return {



            decisionId:

                crypto.randomUUID(),



            confidence,



            risk,



            approved:

                confidence >= 0.7,



            reason:

                confidence >= 0.7

                ?

                "Decision confidence accepted"

                :

                "Decision requires review",



            timestamp:

                Date.now()



        };



    }



}





export const decisionConfidenceAnalyzer =

    new DecisionConfidenceAnalyzer();


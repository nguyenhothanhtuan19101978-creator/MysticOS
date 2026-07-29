import type {
    DecisionQualityScore
}
from "./DecisionQualityScore";



import type {
    DecisionQualityReport
}
from "./DecisionQualityReport";





export class DecisionQualityEngine {



    evaluate(
        scores:DecisionQualityScore[]
    ):
    DecisionQualityReport {



        const total =
            scores.length;



        const averageScore =

            total === 0

            ?

            0

            :

            scores.reduce(

                (
                    sum,
                    item
                ) =>

                    sum + item.score,

                0

            )

            /

            total;




        return {


            generatedAt:
                Date.now(),


            total,


            averageScore,


            decisions:
                scores


        };


    }


}




export const decisionQualityEngine =
    new DecisionQualityEngine();


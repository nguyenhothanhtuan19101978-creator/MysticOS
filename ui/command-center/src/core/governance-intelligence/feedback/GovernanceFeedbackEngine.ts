import {
    governanceFeedbackRegistry
}
from "./GovernanceFeedbackRegistry";



import type {
    GovernanceFeedback
}
from "./GovernanceFeedback";





export class GovernanceFeedbackEngine {



    record(
        feedback:GovernanceFeedback
    ):void {


        governanceFeedbackRegistry
            .register(
                feedback
            );

    }





    evaluateDecision(
        decisionId:string
    ){


        const feedbacks =
            governanceFeedbackRegistry
                .findByDecision(
                    decisionId
                );



        if(
            feedbacks.length === 0
        ){

            return {

                score:0,

                status:"NO_DATA"

            };

        }




        const score =
            feedbacks.reduce(
                (
                    total,
                    item
                ) =>
                    total + item.score,

                0
            )
            /
            feedbacks.length;




        return {


            score,


            status:
                score >= 0.7

                ?

                "GOOD"

                :

                score >= 0.4

                ?

                "WATCH"

                :

                "RISK"



        };


    }



}



export const governanceFeedbackEngine =
    new GovernanceFeedbackEngine();


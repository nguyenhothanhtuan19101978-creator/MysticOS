import {

    governanceLearningMemory

}

from "./GovernanceLearningMemory";



import type {

    GovernanceFeedback

}

from "./GovernanceFeedback";





export interface LearningResult {


    totalFeedback:number;



    successRate:number;



    timestamp:number;



}





export class GovernanceLearningEngine {



    learn():

        LearningResult {



        const feedbacks =

            governanceLearningMemory

                .getAll();





        const total =

            feedbacks.length;





        const success =

            feedbacks.filter(

                item =>

                    item.outcome === "SUCCESS"

            )

            .length;





        return {


            totalFeedback:

                total,



            successRate:

                total === 0

                ?

                0

                :

                success / total,



            timestamp:

                Date.now()



        };



    }





    record(

        feedback:GovernanceFeedback

    ):void {


        governanceLearningMemory

            .record(

                feedback

            );

    }



}





export const governanceLearningEngine =

    new GovernanceLearningEngine();


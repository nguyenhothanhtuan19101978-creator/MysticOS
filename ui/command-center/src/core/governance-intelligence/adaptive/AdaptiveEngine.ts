import {

    governanceLearningMemory

}

from "../learning/GovernanceLearningMemory";



import type {

    GovernanceAdaptation

}

from "./GovernanceAdaptation";





export class AdaptiveEngine {



    analyze():

        GovernanceAdaptation[] {



        const feedbacks =

            governanceLearningMemory

                .getAll();





        const adaptations:

            GovernanceAdaptation[] = [];





        if(

            feedbacks.length === 0

        ){

            return adaptations;

        }





        const failed =

            feedbacks.filter(

                item =>

                    item.outcome === "FAILED"

            );





        if(

            failed.length > 0

        ){


            adaptations.push({


                id:

                    crypto.randomUUID(),



                source:

                    "GovernanceLearningMemory",



                description:

                    "Review governance rules based on failed decisions",



                confidence:

                    failed.length /

                    feedbacks.length,



                timestamp:

                    Date.now()



            });


        }





        return adaptations;


    }



}





export const adaptiveEngine =

    new AdaptiveEngine();


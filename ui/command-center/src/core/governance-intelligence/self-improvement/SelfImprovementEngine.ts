import {

    governanceLearningMemory

}

from "../learning/GovernanceLearningMemory";



import {

    improvementHistory

}

from "./ImprovementHistory";



import type {

    ImprovementProposal

}

from "./ImprovementProposal";





export class SelfImprovementEngine {



    analyze():

        ImprovementProposal[] {



        const feedbacks =

            governanceLearningMemory

                .getAll();





        const proposals:

            ImprovementProposal[] = [];





        const failed =

            feedbacks.filter(

                item =>

                item.outcome === "FAILED"

            );





        if(

            failed.length > 0

        ){


            proposals.push({


                id:

                    crypto.randomUUID(),



                source:

                    "GovernanceLearningMemory",



                description:

                    "Review governance workflow based on failure patterns",



                status:

                    "PROPOSED",



                confidence:

                    failed.length /

                    feedbacks.length,



                timestamp:

                    Date.now()



            });


        }





        proposals.forEach(

            proposal =>

                improvementHistory.add(

                    proposal

                )

        );





        return proposals;


    }



}





export const selfImprovementEngine =

    new SelfImprovementEngine();


import type {

    EvolutionPriority

}

from "./EvolutionPriority";





export class EvolutionPriorityEngine {



    prioritize(


        proposalId:string,


        valueScore:number,


        urgency:number,


        strategicAlignment:number


    ):

    EvolutionPriority {



        const priorityScore =


            (

                valueScore

                +

                urgency

                +

                strategicAlignment

            )

            /

            3;




        return {



            proposalId,



            valueScore,



            urgency,



            strategicAlignment,



            priorityScore,



            recommendation:


                priorityScore >= 0.7


                ?


                "High priority evolution"


                :


                "Evolution can be scheduled later",



            timestamp:

                Date.now()



        };


    }



}





export const evolutionPriorityEngine =

    new EvolutionPriorityEngine();


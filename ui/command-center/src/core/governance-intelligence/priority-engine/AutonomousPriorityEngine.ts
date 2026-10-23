import type {

    PriorityItem

}

from "./PriorityItem";


import type {

    PriorityScore

}

from "./PriorityScore";





export class AutonomousPriorityEngine {



    evaluate(

        item:PriorityItem

    ):

    PriorityScore {



        const score =

            item.value

            +

            item.urgency

            +

            item.alignment;



        return {


            itemId:

                item.id,


            score,


            priority:

                score >= 20

                ?

                "Critical"

                :

                score >= 10

                ?

                "High"

                :

                "Normal",


            timestamp:

                Date.now()



        };


    }



}





export const autonomousPriorityEngine =

    new AutonomousPriorityEngine();


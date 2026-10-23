import type {

    EvolutionImpact

}

from "./EvolutionImpact";





export class EvolutionImpactEngine {



    evaluate(


        proposalId:string,


        benefit:number,


        cost:number


    ):

    EvolutionImpact {



        const valueScore =

            benefit - cost;




        return {



            proposalId,



            benefit,



            cost,



            valueScore,



            recommendation:

                valueScore > 0

                ?

                "Evolution creates positive value"

                :

                "Evolution requires reconsideration",



            timestamp:

                Date.now()



        };



    }



}





export const evolutionImpactEngine =

    new EvolutionImpactEngine();


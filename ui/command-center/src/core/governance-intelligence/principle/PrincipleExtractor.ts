import type {

    GovernanceKnowledge

}

from "../knowledge/GovernanceKnowledge";





import type {

    GovernancePrinciple

}

from "./GovernancePrinciple";





export class PrincipleExtractor {



    extract(

        knowledge:GovernanceKnowledge

    ):

    GovernancePrinciple | null {



        if(

            knowledge.confidence < 0.8

        ){

            return null;

        }





        return {


            id:

                crypto.randomUUID(),



            type:

                "ARCHITECTURE",



            title:

                knowledge.title,



            statement:

                knowledge.description,



            confidence:

                knowledge.confidence,



            sourceKnowledgeId:

                knowledge.id,



            createdAt:

                Date.now()


        };


    }



}





export const principleExtractor =

    new PrincipleExtractor();


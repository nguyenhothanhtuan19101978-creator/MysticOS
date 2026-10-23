import type {

    GovernanceKnowledge

}

from "./GovernanceKnowledge";





import {

    knowledgeRegistry

}

from "./KnowledgeRegistry";





export type KnowledgeEvolutionAction =

    | "REINFORCE"

    | "WEAKEN"

    | "PROMOTE";





export interface KnowledgeEvolutionResult {


    action:

        KnowledgeEvolutionAction;



    score:number;



    timestamp:number;



}





export class KnowledgeEvolutionEngine {





    evolve(

        knowledge:GovernanceKnowledge,

        evidenceCount:number

    ):

    KnowledgeEvolutionResult {





        const score =

            Math.min(

                1,

                (

                    knowledge.confidence +

                    evidenceCount / 10

                )

                /

                2

            );





        let action:

            KnowledgeEvolutionAction;





        if(score >= 0.8){


            action =

                "PROMOTE";


        }

        else if(score >= 0.5){


            action =

                "REINFORCE";


        }

        else {


            action =

                "WEAKEN";


        }





        return {


            action,


            score,


            timestamp:

                Date.now()


        };


    }





    evaluateAll() {



        return knowledgeRegistry

            .getAll()

            .map(

                knowledge =>

                    this.evolve(

                        knowledge,

                        knowledge.evidenceCount

                    )

            );


    }



}





export const knowledgeEvolutionEngine =

    new KnowledgeEvolutionEngine();


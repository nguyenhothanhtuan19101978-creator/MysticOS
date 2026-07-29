import type {

    GovernanceKnowledge

}

from "./GovernanceKnowledge";





export interface KnowledgeScore {


    stability:number;


    importance:number;


    score:number;


}





export class KnowledgeEvaluator {



    evaluate(

        knowledge:GovernanceKnowledge

    ):

    KnowledgeScore {



        const stability =

            Math.min(

                1,

                knowledge.evidenceCount / 10

            );





        const importance =

            knowledge.confidence;





        return {


            stability,


            importance,



            score:

                (

                    stability +

                    importance

                )

                /

                2


        };


    }



}





export const knowledgeEvaluator =

    new KnowledgeEvaluator();


import {

    ConstitutionKnowledgeGraphEngine

} from "../../graph/ConstitutionKnowledgeGraphEngine";



import {

    ConstitutionKnowledgeContextQueryEngine

} from "../ConstitutionKnowledgeContextQueryEngine";



export class ConstitutionKnowledgeContextQueryTest {



    run(){


        const graph =

            new ConstitutionKnowledgeGraphEngine();





        graph.connect({

            relationshipId:

                "REL-001",


            sourceEntityId:

                "RULE-001",


            targetEntityId:

                "POLICY-001",


            type:

                "SUPPORTS",


            confidence:

                0.95,


            createdAt:

                Date.now()

        });





        const query =

            new ConstitutionKnowledgeContextQueryEngine(

                graph

            );





        const result =

            query.query({

                entityId:

                    "RULE-001",


                depth:

                    1

            });





        return {


            success:

                result.relationshipCount === 1,


            related:

                result.relatedEntities

        };

    }

}
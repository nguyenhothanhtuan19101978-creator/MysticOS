import {

    ConstitutionKnowledgeGraphEngine

} from "../ConstitutionKnowledgeGraphEngine";



export class ConstitutionKnowledgeGraphEngineTest {



    run(){


        const graph =

            new ConstitutionKnowledgeGraphEngine();





        const result =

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





        return {


            success:

                result.length === 1,


            relationships:

                result.length

        };

    }

}
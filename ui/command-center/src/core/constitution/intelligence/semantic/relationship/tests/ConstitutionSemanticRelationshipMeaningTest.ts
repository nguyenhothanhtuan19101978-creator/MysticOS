import {

    ConstitutionSemanticRelationshipMeaningEngine

} from "../ConstitutionSemanticRelationshipMeaningEngine";



export class ConstitutionSemanticRelationshipMeaningTest {



    run(){


        const engine =

            new ConstitutionSemanticRelationshipMeaningEngine();





        const result =

            engine.analyze({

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

                result.meaning === "FOUNDATION_SUPPORT",


            meaning:

                result.meaning

        };

    }

}
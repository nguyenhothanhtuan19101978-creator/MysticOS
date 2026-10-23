import {

    ConstitutionKnowledgeGovernanceBridge

} from "../ConstitutionKnowledgeGovernanceBridge";



export class ConstitutionKnowledgeGovernanceBridgeTest {



    run(){


        const bridge =

            new ConstitutionKnowledgeGovernanceBridge();





        const result =

            bridge.adapt({

                entityId:

                    "RULE-001",


                relatedEntities:

                    [

                        "POLICY-001"

                    ],


                relationshipCount:

                    1,


                generatedAt:

                    Date.now()

            });





        return {


            success:

                result.priority === "MEDIUM",


            priority:

                result.priority

        };

    }

}
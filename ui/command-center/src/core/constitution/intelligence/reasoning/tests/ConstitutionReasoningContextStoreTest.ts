import {

    ConstitutionReasoningContextStore

} from "../ConstitutionReasoningContextStore";



export class ConstitutionReasoningContextStoreTest {



    run(){


        const store =

            new ConstitutionReasoningContextStore();





        const result =

            store.add({

                entityId:

                    "RULE-001",


                semanticMeaning:

                    "FOUNDATION_SUPPORT",


                evidenceConfidence:

                    0.9,


                observations:

                    [

                        "Rule supports governance structure"

                    ],


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.length === 1,


            entity:

                result[0].entityId

        };

    }

}
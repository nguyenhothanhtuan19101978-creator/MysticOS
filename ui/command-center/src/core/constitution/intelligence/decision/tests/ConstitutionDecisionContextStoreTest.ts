import {

    ConstitutionDecisionContextStore

} from "../ConstitutionDecisionContextStore";



export class ConstitutionDecisionContextStoreTest {



    run(){


        const store =

            new ConstitutionDecisionContextStore();





        const result =

            store.add({

                entityId:

                    "RULE-001",


                reasoningInsight:

                    "Governance stability requires review",


                evidenceConfidence:

                    0.85,


                observations:

                    [

                        "Evidence validated"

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
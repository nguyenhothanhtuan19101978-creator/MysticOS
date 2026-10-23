import {

    ConstitutionKnowledgeEntityStore

} from "../ConstitutionKnowledgeEntityStore";



export class ConstitutionKnowledgeEntityStoreTest {



    run(){


        const store =

            new ConstitutionKnowledgeEntityStore();





        const result =

            store.add({

                entityId:

                    "RULE-001",


                type:

                    "RULE",


                name:

                    "Constitution Rule",


                description:

                    "Core governance rule",


                confidence:

                    1,


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.length === 1,


            count:

                result.length

        };

    }

}
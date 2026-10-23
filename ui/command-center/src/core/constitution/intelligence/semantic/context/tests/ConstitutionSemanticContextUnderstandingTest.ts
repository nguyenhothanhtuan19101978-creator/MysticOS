import {

    ConstitutionSemanticContextUnderstandingEngine

} from "../ConstitutionSemanticContextUnderstandingEngine";



export class ConstitutionSemanticContextUnderstandingTest {



    run(){


        const engine =

            new ConstitutionSemanticContextUnderstandingEngine();





        const result =

            engine.understand({

                entityId:

                    "RULE-001",


                relatedMeanings:

                    [

                        "FOUNDATION_SUPPORT"

                    ]

            });





        return {


            success:

                result.semanticConfidence > 0,


            confidence:

                result.semanticConfidence

        };

    }

}
import {

    ConstitutionLearningPatternExtractionEngine

} from "../ConstitutionLearningPatternExtractionEngine";



export class ConstitutionLearningPatternExtractionTest {



    run(){


        const engine =

            new ConstitutionLearningPatternExtractionEngine();





        const result =

            engine.extract({

                entityId:

                    "RUNTIME-001",


                planId:

                    "PLAN-001",


                status:

                    "SUCCESS",


                summary:

                    "Outcome matched expected result",


                confidence:

                    0.9,


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.type === "POSITIVE",


            type:

                result.type

        };

    }

}
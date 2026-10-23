import {

    ConstitutionDecisionOptionEvaluationEngine

} from "../ConstitutionDecisionOptionEvaluationEngine";



export class ConstitutionDecisionOptionEvaluationTest {



    run(){


        const engine =

            new ConstitutionDecisionOptionEvaluationEngine();





        const result =

            engine.evaluate({

                optionId:

                    "OPTION-A",


                description:

                    "Repair runtime component",


                expectedImpact:

                    "Improve stability",


                confidence:

                    0.9,


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.score === 0.9,


            score:

                result.score

        };

    }

}
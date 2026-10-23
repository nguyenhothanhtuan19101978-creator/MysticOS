import {

    ConstitutionPredictiveAwarenessEngine

} from "../ConstitutionPredictiveAwarenessEngine";



export class ConstitutionPredictiveAwarenessTest {



    run(){


        const engine =

            new ConstitutionPredictiveAwarenessEngine();





        const result =

            engine.predict(

                "CONSTITUTION-V1",

                [

                    {

                        recordId:

                            "OLD",


                        constitutionId:

                            "CONSTITUTION-V1",


                        health:

                            "HEALTHY",


                        confidence:

                            0.9,


                        evidenceCount:

                            10,


                        timestamp:

                            Date.now()

                    },

                    {

                        recordId:

                            "NEW",


                        constitutionId:

                            "CONSTITUTION-V1",


                        health:

                            "WARNING",


                        confidence:

                            0.7,


                        evidenceCount:

                            12,


                        timestamp:

                            Date.now()

                    }

                ]

            );





        return {


            success:

                result.risk ===

                "MEDIUM",


            confidence:

                result.confidence

        };

    }

}
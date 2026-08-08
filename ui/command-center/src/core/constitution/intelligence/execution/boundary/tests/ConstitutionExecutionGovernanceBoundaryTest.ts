import {

    ConstitutionExecutionGovernanceBoundaryEngine

} from "../ConstitutionExecutionGovernanceBoundaryEngine";



export class ConstitutionExecutionGovernanceBoundaryTest {



    run(){


        const engine =

            new ConstitutionExecutionGovernanceBoundaryEngine();





        const result =

            engine.evaluate({

                entityId:

                    "RUNTIME-001",


                planId:

                    "PLAN-001",


                status:

                    "READY",


                confidence:

                    0.85,


                reasons:

                    [

                        "Ready"

                    ],


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.state === "ALLOWED_FOR_REVIEW",


            state:

                result.state

        };

    }

}
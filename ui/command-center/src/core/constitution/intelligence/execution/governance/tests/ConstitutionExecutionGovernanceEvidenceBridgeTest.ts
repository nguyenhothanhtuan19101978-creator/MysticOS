import {

    ConstitutionExecutionGovernanceEvidenceBridge

} from "../ConstitutionExecutionGovernanceEvidenceBridge";



export class ConstitutionExecutionGovernanceEvidenceBridgeTest {



    run(){


        const bridge =

            new ConstitutionExecutionGovernanceEvidenceBridge();





        const result =

            bridge.adapt({

                entityId:

                    "RUNTIME-001",


                planId:

                    "PLAN-001",


                state:

                    "ALLOWED_FOR_REVIEW",


                confidence:

                    0.85,


                reasons:

                    [

                        "Execution conditions satisfied"

                    ],


                createdAt:

                    Date.now()

            });





        return {


            success:

                result.level === "IMPORTANT",


            level:

                result.level

        };

    }

}
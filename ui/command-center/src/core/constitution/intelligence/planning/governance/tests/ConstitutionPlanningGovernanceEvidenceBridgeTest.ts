import {

    ConstitutionPlanningGovernanceEvidenceBridge

} from "../ConstitutionPlanningGovernanceEvidenceBridge";



export class ConstitutionPlanningGovernanceEvidenceBridgeTest {



    run(){


        const bridge =

            new ConstitutionPlanningGovernanceEvidenceBridge();





        const result =

            bridge.adapt({

                planId:

                    "PLAN-001",


                status:

                    "VALID",


                confidence:

                    0.85,


                reasons:

                    [

                        "Plan validated"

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
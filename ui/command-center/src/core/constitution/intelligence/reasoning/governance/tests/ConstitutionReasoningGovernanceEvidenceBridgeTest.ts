import {

    ConstitutionReasoningGovernanceEvidenceBridge

} from "../ConstitutionReasoningGovernanceEvidenceBridge";



export class ConstitutionReasoningGovernanceEvidenceBridgeTest {



    run(){


        const bridge =

            new ConstitutionReasoningGovernanceEvidenceBridge();





        const result =

            bridge.adapt({

                entityId:

                    "RULE-001",


                status:

                    "ALLOWED",


                reason:

                    "Evidence confidence acceptable",


                confidence:

                    0.9,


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
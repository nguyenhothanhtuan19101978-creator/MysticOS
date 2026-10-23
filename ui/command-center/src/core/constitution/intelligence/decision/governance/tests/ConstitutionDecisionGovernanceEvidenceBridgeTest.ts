import {

    ConstitutionDecisionGovernanceEvidenceBridge

} from "../ConstitutionDecisionGovernanceEvidenceBridge";



export class ConstitutionDecisionGovernanceEvidenceBridgeTest {



    run(){


        const bridge =

            new ConstitutionDecisionGovernanceEvidenceBridge();





        const result =

            bridge.adapt({

                recommendedOptionId:

                    "OPTION-A",


                reasoning:

                    "Best evidence score",


                confidence:

                    0.9,


                evidenceCount:

                    2,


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
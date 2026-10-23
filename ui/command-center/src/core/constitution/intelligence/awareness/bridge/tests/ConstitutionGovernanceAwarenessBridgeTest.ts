import {

    ConstitutionGovernanceAwarenessBridge

} from "../ConstitutionGovernanceAwarenessBridge";



export class ConstitutionGovernanceAwarenessBridgeTest {



    run(){


        const bridge =

            new ConstitutionGovernanceAwarenessBridge();





        const result =

            bridge.adapt({

                constitutionId:

                    "CONSTITUTION-V1",


                risk:

                    "MEDIUM",


                confidence:

                    0.6,


                signals:

                    [],


                generatedAt:

                    Date.now()

            });





        return {


            success:

                result.level === "WARNING",


            confidence:

                result.confidence

        };

    }

}
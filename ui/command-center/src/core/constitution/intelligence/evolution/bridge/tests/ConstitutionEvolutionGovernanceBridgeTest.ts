import {

    ConstitutionEvolutionGovernanceBridge

} from "../ConstitutionEvolutionGovernanceBridge";



export class ConstitutionEvolutionGovernanceBridgeTest {



    run(){


        const bridge =

            new ConstitutionEvolutionGovernanceBridge();





        const result =

            bridge.adapt({

                constitutionId:

                    "CONSTITUTION-V1",


                status:

                    "GROWING",


                previousIndex:

                    0.6,


                currentIndex:

                    0.8,


                delta:

                    0.2,


                generatedAt:

                    Date.now()

            });





        return {


            success:

                result.priority === "LOW",


            priority:

                result.priority

        };

    }

}
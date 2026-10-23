import {

    ConstitutionIntelligenceSurfaceAdapter

} from "../ConstitutionIntelligenceSurfaceAdapter";



export class ConstitutionIntelligenceSurfaceTest {



    run(){


        const adapter =

            new ConstitutionIntelligenceSurfaceAdapter();





        const state =

            adapter.adapt({

                constitutionId:

                    "CONSTITUTION-V1",


                totalEvidence:

                    5,


                averageConfidence:

                    0.95,


                health:

                    "HEALTHY",


                evidence:

                    [],


                generatedAt:

                    Date.now()

            });





        return {


            success:

                state.governanceReady,


            health:

                state.health

        };

    }

}
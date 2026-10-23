import {

    ConstitutionIntelligenceAwarenessEvidenceGenerator

} from "../ConstitutionIntelligenceAwarenessEvidenceGenerator";



export class ConstitutionIntelligenceAwarenessEvidenceGeneratorTest {



    run(){


        const generator =

            new ConstitutionIntelligenceAwarenessEvidenceGenerator();





        const evidence =

            generator.generate({


                awarenessId:

                    "AWARENESS-001",


                intelligenceState:

                    "STABLE",


                moduleCount:

                    5,


                healthyModuleCount:

                    5,


                degradedModuleCount:

                    0,


                criticalModuleCount:

                    0,


                confidence:

                    0.9,


                generatedAt:

                    Date.now()

            });





        return {


            success:

                evidence.confidence === 0.9

        };

    }

}
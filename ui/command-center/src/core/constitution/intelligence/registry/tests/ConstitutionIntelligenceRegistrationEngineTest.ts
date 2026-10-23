import {

    ConstitutionIntelligenceRegistry

} from "../ConstitutionIntelligenceRegistry";


import {

    ConstitutionIntelligenceRegistrationEngine

} from "../ConstitutionIntelligenceRegistrationEngine";



export class ConstitutionIntelligenceRegistrationEngineTest {



    run(){


        const registry =

            new ConstitutionIntelligenceRegistry();





        const engine =

            new ConstitutionIntelligenceRegistrationEngine(

                registry

            );





        const result =

            engine.register({


                moduleId:

                    "CONSTITUTION-SEMANTIC",


                moduleName:

                    "Semantic Understanding Engine",


                domain:

                    "SEMANTIC",


                version:

                    "1.0",


                capabilities:

                    [

                        "CONTEXT_ANALYSIS",

                        "RELATION_REASONING"

                    ],


                confidence:

                    0.9

            });





        return {


            success:

                result.registered

                    && registry.list().length === 1

        };

    }

}
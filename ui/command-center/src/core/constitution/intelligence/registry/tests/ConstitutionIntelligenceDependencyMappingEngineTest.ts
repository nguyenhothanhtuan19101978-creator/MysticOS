import {

    ConstitutionIntelligenceDependencyRegistry

} from "../ConstitutionIntelligenceDependencyRegistry";


import {

    ConstitutionIntelligenceDependencyMappingEngine

} from "../ConstitutionIntelligenceDependencyMappingEngine";



export class ConstitutionIntelligenceDependencyMappingEngineTest {



    run(){


        const registry =

            new ConstitutionIntelligenceDependencyRegistry();





        const engine =

            new ConstitutionIntelligenceDependencyMappingEngine(

                registry

            );





        engine.map({


            sourceModuleId:

                "CONSTITUTION-REASONING",


            targetModuleId:

                "CONSTITUTION-KNOWLEDGE",


            dependencyType:

                "REQUIRED",


            confidence:

                0.95,


            createdAt:

                Date.now()

        });





        return {


            success:

                engine.resolve(

                    "CONSTITUTION-REASONING"

                ).length === 1

        };

    }

}
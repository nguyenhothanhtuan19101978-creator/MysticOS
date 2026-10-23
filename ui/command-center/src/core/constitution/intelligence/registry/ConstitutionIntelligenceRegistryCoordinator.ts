import {

    ConstitutionIntelligenceRegistry

} from "./ConstitutionIntelligenceRegistry";


import {

    ConstitutionIntelligenceDependencyRegistry

} from "./ConstitutionIntelligenceDependencyRegistry";


import {

    ConstitutionIntelligenceHealthRegistry

} from "./ConstitutionIntelligenceHealthRegistry";


import type {

    ConstitutionIntelligenceRegistrySnapshot

} from "./ConstitutionIntelligenceRegistryCoordinatorContract";



export class ConstitutionIntelligenceRegistryCoordinator {



    private readonly registry:

        ConstitutionIntelligenceRegistry;



    private readonly dependencyRegistry:

        ConstitutionIntelligenceDependencyRegistry;



    private readonly healthRegistry:

        ConstitutionIntelligenceHealthRegistry;





    constructor(

        registry:

            ConstitutionIntelligenceRegistry,


        dependencyRegistry:

            ConstitutionIntelligenceDependencyRegistry,


        healthRegistry:

            ConstitutionIntelligenceHealthRegistry

    ){


        this.registry = registry;


        this.dependencyRegistry = dependencyRegistry;


        this.healthRegistry = healthRegistry;

    }





    snapshot():

        ConstitutionIntelligenceRegistrySnapshot {


        return {


            modules:

                this.registry.list(),


            dependencies:

                this.dependencyRegistry.list(),


            health:

                this.healthRegistry.list(),


            generatedAt:

                Date.now()

        };

    }

}
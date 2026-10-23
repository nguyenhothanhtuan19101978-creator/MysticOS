import {

    ConstitutionIntelligenceDependencyRegistry

} from "./ConstitutionIntelligenceDependencyRegistry";


import type {

    ConstitutionIntelligenceDependency

} from "./ConstitutionIntelligenceDependencyContract";



export class ConstitutionIntelligenceDependencyMappingEngine {



    private readonly registry:

        ConstitutionIntelligenceDependencyRegistry;





    constructor(

        registry:

            ConstitutionIntelligenceDependencyRegistry

    ){

        this.registry = registry;

    }





    map(

        dependency:

            ConstitutionIntelligenceDependency

    ):

        void {


        this.registry.add(

            dependency

        );

    }





    resolve(

        moduleId:

            string

    ):

        ConstitutionIntelligenceDependency[] {


        return this.registry.getDependencies(

            moduleId

        );

    }

}
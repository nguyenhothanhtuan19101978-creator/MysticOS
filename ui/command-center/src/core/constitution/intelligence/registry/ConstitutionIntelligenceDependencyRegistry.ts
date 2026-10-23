import type {

    ConstitutionIntelligenceDependency

} from "./ConstitutionIntelligenceDependencyContract";



export class ConstitutionIntelligenceDependencyRegistry {



    private readonly dependencies:

        ConstitutionIntelligenceDependency[];





    constructor(){


        this.dependencies = [];

    }





    add(

        dependency:

            ConstitutionIntelligenceDependency

    ):

        void {


        this.dependencies.push(

            dependency

        );

    }





    getDependencies(

        moduleId:

            string

    ):

        ConstitutionIntelligenceDependency[] {


        return this.dependencies.filter(

            dependency =>

                dependency.sourceModuleId === moduleId

        );

    }





    list():

        ConstitutionIntelligenceDependency[] {


        return [

            ...this.dependencies

        ];

    }

}
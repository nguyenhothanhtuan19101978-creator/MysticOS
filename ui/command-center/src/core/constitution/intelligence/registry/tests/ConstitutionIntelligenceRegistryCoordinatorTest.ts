import {

    ConstitutionIntelligenceRegistry

} from "../ConstitutionIntelligenceRegistry";


import {

    ConstitutionIntelligenceDependencyRegistry

} from "../ConstitutionIntelligenceDependencyRegistry";


import {

    ConstitutionIntelligenceHealthRegistry

} from "../ConstitutionIntelligenceHealthRegistry";


import {

    ConstitutionIntelligenceRegistryCoordinator

} from "../ConstitutionIntelligenceRegistryCoordinator";



export class ConstitutionIntelligenceRegistryCoordinatorTest {



    run(){


        const coordinator =

            new ConstitutionIntelligenceRegistryCoordinator(


                new ConstitutionIntelligenceRegistry(),


                new ConstitutionIntelligenceDependencyRegistry(),


                new ConstitutionIntelligenceHealthRegistry()

            );





        const snapshot =

            coordinator.snapshot();





        return {


            success:

                snapshot.generatedAt > 0

        };

    }

}
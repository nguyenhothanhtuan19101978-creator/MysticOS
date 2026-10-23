import {

    ConstitutionIntelligenceRegistry

} from "./ConstitutionIntelligenceRegistry";


import type {

    ConstitutionIntelligenceModuleStatus

} from "./ConstitutionIntelligenceRegistryContract";


import type {

    ConstitutionIntelligenceRegistrationRequest,

    ConstitutionIntelligenceRegistrationResult

} from "./ConstitutionIntelligenceRegistrationContract";


import type {

    ConstitutionIntelligenceRegistryEntry

} from "./ConstitutionIntelligenceRegistryContract";



export class ConstitutionIntelligenceRegistrationEngine {



    private readonly registry:

        ConstitutionIntelligenceRegistry;





    constructor(

        registry:

            ConstitutionIntelligenceRegistry

    ){

        this.registry = registry;

    }





    register(

        request:

            ConstitutionIntelligenceRegistrationRequest

    ):

        ConstitutionIntelligenceRegistrationResult {



        const status:

            ConstitutionIntelligenceModuleStatus =

                "ACTIVE";





        const entry:

            ConstitutionIntelligenceRegistryEntry = {


            moduleId:

                request.moduleId,


            moduleName:

                request.moduleName,


            domain:

                request.domain,


            version:

                request.version,


            status,


            capabilities:

                request.capabilities,


            confidence:

                request.confidence,


            registeredAt:

                Date.now()

        };





        this.registry.register(

            entry

        );





        return {


            registered:

                true,


            entry,


            registrationTimestamp:

                Date.now()

        };

    }

}
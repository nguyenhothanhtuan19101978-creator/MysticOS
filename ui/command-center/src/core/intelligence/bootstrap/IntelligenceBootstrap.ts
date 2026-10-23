/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceBootstrap
 *
 * Initializes Intelligence Capability Layer.
 *
 * MCK-024
 */



import {
    IntelligenceServiceRegistry
} from "../service/IntelligenceServiceRegistry";


import {
    RuntimeIntelligenceAssembly
} from "../service/RuntimeIntelligenceAssembly";








export class IntelligenceBootstrap {



    static initialize():

    IntelligenceServiceRegistry {



        const registry =
            new IntelligenceServiceRegistry();




        RuntimeIntelligenceAssembly.register(

            registry

        );




        return registry;


    }



}
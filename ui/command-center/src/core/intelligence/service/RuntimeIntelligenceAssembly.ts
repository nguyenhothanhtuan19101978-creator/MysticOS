/**
 * Mystic Intelligence Framework (MIF)
 *
 * RuntimeIntelligenceAssembly
 *
 * Registers runtime intelligence services.
 *
 * MCK-023.1
 */



import {
    IntelligenceServiceRegistry
} from "./IntelligenceServiceRegistry";


import {
    RuntimeIntelligenceService
} from "./RuntimeIntelligenceService";








export class RuntimeIntelligenceAssembly {



    static register(

        registry:
            IntelligenceServiceRegistry

    ):
    void {



        const runtimeService =
            new RuntimeIntelligenceService();




        registry.register(

            runtimeService

        );


    }



}
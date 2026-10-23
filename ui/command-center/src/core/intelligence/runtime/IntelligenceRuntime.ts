/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceRuntime
 *
 * Runtime access gateway for Intelligence Services.
 *
 * MCK-025
 */


import type {
    IntelligenceService
} from "../service/IntelligenceServiceRegistry";


import {
    IntelligenceServiceRegistry
} from "../service/IntelligenceServiceRegistry";







export class IntelligenceRuntime {



    private readonly registry:
        IntelligenceServiceRegistry;







    constructor(
        registry:
            IntelligenceServiceRegistry
    ){

        this.registry =
            registry;

    }









    getService<T extends IntelligenceService>(

        id:
            string

    ):
    T | undefined {


        return this.registry.resolve<T>(
            id
        );


    }









    hasService(

        id:
            string

    ):
    boolean {


        return this.registry.has(
            id
        );


    }







    listServices():

    IntelligenceService[] {


        return this.registry.list();

    }



}
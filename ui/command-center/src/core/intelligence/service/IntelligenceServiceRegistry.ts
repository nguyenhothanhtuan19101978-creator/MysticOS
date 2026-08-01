/**
 * Mystic Intelligence Framework (MIF)
 *
 * IntelligenceServiceRegistry
 *
 * Stores Intelligence Services.
 *
 * MCK-023
 */



export interface IntelligenceService {



    id:string;



}









export class IntelligenceServiceRegistry {



    private readonly services:
        Map<string, IntelligenceService>;





    constructor(){


        this.services =
            new Map();


    }









    register(
        service:
            IntelligenceService
    ):
    void {


        this.services.set(

            service.id,

            service

        );


    }









    resolve<T extends IntelligenceService>(
        id:
            string
    ):
    T | undefined {


        return this.services.get(
            id
        ) as T | undefined;


    }









    list():
    IntelligenceService[] {


        return Array.from(

            this.services.values()

        );


    }









    has(
        id:
            string
    ):
    boolean {


        return this.services.has(
            id
        );


    }


}
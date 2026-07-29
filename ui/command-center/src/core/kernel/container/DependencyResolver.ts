// src/core/kernel/container/DependencyResolver.ts


import type {
    IService
} from "../types";


import type {
    ServiceProvider
} from "./ServiceProvider";





/**
 * Dependency Resolver
 *
 * MUI-002.4.2
 *
 * Responsible for resolving
 * managed service instances.
 */
export class DependencyResolver {



    private providers:
    Map<string, ServiceProvider<any>>
    =
    new Map();




    private instances:
    Map<string, IService>
    =
    new Map();







    registerProvider<T extends IService>(
        provider: ServiceProvider<T>
    ):void {


        this.providers.set(
            provider.id,
            provider
        );


    }








    resolve<T extends IService>(
        id:string
    ):T {


        /**
         * Singleton cache
         */
        const existing =
            this.instances.get(id);



        if(existing){

            return existing as T;

        }






        const provider =
            this.providers.get(id);




        if(!provider){


            throw new Error(
                `Provider not found: ${id}`
            );


        }






        const instance =
            provider.create();




        this.instances.set(
            id,
            instance
        );



        return instance as T;


    }








    hasProvider(
        id:string
    ):boolean {


        return this.providers.has(id);


    }








    clear():void {


        this.providers.clear();


        this.instances.clear();


    }



}
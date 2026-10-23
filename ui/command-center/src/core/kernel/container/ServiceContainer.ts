// src/core/kernel/container/ServiceContainer.ts


import type {
    IService
} from "../types";


import {
    ServiceRegistry
} from "../ServiceRegistry";


import {
    DependencyResolver
} from "./DependencyResolver";


import type {
    ServiceProvider
} from "./ServiceProvider";





/**
 * Unified Service Container
 *
 * MUI-002.4.3
 *
 * Bridge between:
 *
 * ServiceRegistry
 * DependencyResolver
 * Provider Layer
 */
export class ServiceContainer {



    private readonly registry:
    ServiceRegistry;



    private readonly resolver:
    DependencyResolver;







    constructor(){

        this.registry =
            new ServiceRegistry();


        this.resolver =
            new DependencyResolver();

    }








    /**
     * Register existing service instance
     */
    register(
        service:IService
    ):void {


        this.registry
            .register(
                service
            );


    }








    /**
     * Register provider
     */
    registerProvider<T extends IService>(
        provider:ServiceProvider<T>
    ):void {


        this.resolver
            .registerProvider(
                provider
            );


    }








    /**
     * Resolve provider service
     */
    resolve<T extends IService>(
        id:string
    ):T {


        return this.resolver
            .resolve<T>(
                id
            );


    }








    /**
     * Get registered service
     */
    get<T extends IService>(
        id:string
    ):T {


        return this.registry
            .get<T>(
                id
            );


    }








    has(
        id:string
    ):boolean {


        return (
            this.registry.has(id)
            ||
            this.resolver.hasProvider(id)
        );


    }








    clear():void {


        this.registry.clear();


        this.resolver.clear();


    }

}
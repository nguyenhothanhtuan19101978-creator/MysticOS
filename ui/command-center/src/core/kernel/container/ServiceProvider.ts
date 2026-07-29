// src/core/kernel/container/ServiceProvider.ts


import type {
    IService
} from "../types";




/**
 * Service Provider Contract
 *
 * Creates managed service instances.
 *
 * MUI-002.4.1
 */
export interface ServiceProvider<
    T extends IService
> {


    /**
     * Unique service identifier
     */
    id:string;



    /**
     * Create service instance
     */
    create():

    T;


}
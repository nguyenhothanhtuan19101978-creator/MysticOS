// src/core/kernel/KernelContext.ts


import type {
    Kernel
} from "./Kernel";


import {
    ServiceRegistry
} from "./ServiceRegistry";


import {
    EventBus
} from "./EventBus";


import {
    LifecycleManager
} from "./LifecycleManager";


import {
    HealthCenter
} from "./HealthCenter";





export interface IKernelContext {


    kernel: Kernel;


    services: ServiceRegistry;


    events: EventBus;


    lifecycle: LifecycleManager;


    health: HealthCenter;


}







export class KernelContext
implements IKernelContext {


    public readonly kernel: Kernel;


    public readonly services: ServiceRegistry;


    public readonly events: EventBus;


    public readonly lifecycle: LifecycleManager;


    public readonly health: HealthCenter;








    constructor(
        kernel: Kernel,
        services: ServiceRegistry,
        events: EventBus,
        lifecycle: LifecycleManager,
        health: HealthCenter
    ){


        this.kernel =
            kernel;


        this.services =
            services;


        this.events =
            events;


        this.lifecycle =
            lifecycle;


        this.health =
            health;


    }



}
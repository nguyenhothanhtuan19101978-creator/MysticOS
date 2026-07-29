// src/core/kernel/Kernel.ts


import { EventBus } from "./EventBus";

import { ServiceRegistry } from "./ServiceRegistry";

import {
    ServiceContainer
} from "./container/ServiceContainer";


import {
    LifecycleManager,
    LifecycleState
} from "./LifecycleManager";


import {
    HealthCenter,
    HealthStatus
} from "./HealthCenter";


import {
    KernelContext
} from "./KernelContext";


import type {
    IService,
    IKernel,
} from "./types";






export class Kernel
implements IKernel {




    private static instance:
        Kernel | null = null;





    public readonly eventBus:
        EventBus;




    private readonly registry:
        ServiceRegistry;



    /**
     * MUI-002.4.4
     *
     * Unified Service Container
     *
     * Compatibility Layer
     */
    public readonly container:
        ServiceContainer;





    public readonly lifecycle:
        LifecycleManager;





    public readonly health:
        HealthCenter;





    private readonly context:
        KernelContext;





    private startedAt:
        number | null = null;




    private online =
        false;




    private initialized =
        false;







    public static getInstance():

    Kernel {


        if(!Kernel.instance){


            Kernel.instance =
                new Kernel();

        }



        return Kernel.instance;


    }








    private constructor(){



        console.log(
            "🔥 KERNEL CREATED"
        );



        this.eventBus =
            new EventBus();




        /*
         * Legacy Registry
         */
        this.registry =
            new ServiceRegistry();



        /*
         * MUI-002.4.4
         *
         * New Container Boundary
         */
        this.container =
            new ServiceContainer();





        this.lifecycle =
            new LifecycleManager();





        this.health =
            new HealthCenter();





        this.lifecycle.register(
            "kernel"
        );



        this.health.register(
            "kernel"
        );





        this.context =
            new KernelContext(

                this,

                this.registry,

                this.eventBus,

                this.lifecycle,

                this.health

            );


    }









    register(
        service:IService
    ):void {



        /*
         * Legacy path
         */
        this.registry.register(
            service
        );



        /*
         * New container path
         */
        this.container.register(
            service
        );



        this.lifecycle.register(
            service.id
        );



        this.health.register(
            service.id
        );


    }









    get<T extends IService>(
        id:string
    ):T {


        console.log(
            "REQUEST SERVICE:",
            id
        );



        return this.registry.get<T>(
            id
        );


    }








    /**
     * MUI-002.4.4
     *
     * New Dependency Resolution API
     */
    resolve<T extends IService>(
        id:string
    ):T {


        return this.container
            .resolve<T>(
                id
            );


    }









    async initialize():

    Promise<void>{



        if(this.initialized){


            console.log(
                "⚠ Kernel already initialized"
            );


            return;

        }






        console.log(
            "⚙ Initializing services..."
        );






        this.lifecycle.transition(
            "kernel",
            LifecycleState.INITIALIZED
        );



        this.health.update(
            "kernel",
            HealthStatus.HEALTHY
        );








        for(
            const service
            of this.registry.list()
        ){



            this.lifecycle.transition(

                service.id,

                LifecycleState.INITIALIZED

            );



            await service.initialize();



            this.health.update(

                service.id,

                HealthStatus.HEALTHY

            );


        }







        this.initialized =
            true;






        this.eventBus.emit(
            "kernel.initialized"
        );


    }









    async start():

    Promise<void>{



        if(this.online){


            console.log(
                "⚠ Kernel already online"
            );


            return;

        }






        console.log(
            "🚀 Starting services..."
        );






        this.lifecycle.transition(
            "kernel",
            LifecycleState.STARTING
        );







        for(
            const service
            of this.registry.list()
        ){



            this.lifecycle.transition(

                service.id,

                LifecycleState.STARTING

            );



            await service.start();




            this.lifecycle.transition(

                service.id,

                LifecycleState.RUNNING

            );



            this.health.update(

                service.id,

                HealthStatus.HEALTHY

            );


        }







        this.startedAt =
            Date.now();




        this.online =
            true;





        this.lifecycle.transition(
            "kernel",
            LifecycleState.RUNNING
        );



        this.health.update(
            "kernel",
            HealthStatus.HEALTHY
        );





        this.eventBus.emit(
            "kernel.started"
        );


    }









    async boot():

    Promise<void>{


        await this.initialize();


        await this.start();


    }









    private getRuntimeService():

    IService | undefined {


        if(
            this.registry.has(
                "runtime"
            )
        ){


            return this.registry.get<IService>(
                "runtime"
            );


        }



        return undefined;


    }









    async shutdown():

    Promise<void>{



        console.log(
            "🛑 Kernel shutdown starting..."
        );





        this.lifecycle.transition(
            "kernel",
            LifecycleState.STOPPING
        );





        const runtime =
            this.getRuntimeService();





        if(runtime){


            await runtime.stop();


            await runtime.dispose();


        }






        const services =

            this.registry

                .list()

                .reverse();







        for(
            const service
            of services
        ){



            if(
                service.id === "runtime"
            ){

                continue;

            }





            await service.stop();


            await service.dispose();




            this.lifecycle.transition(

                service.id,

                LifecycleState.STOPPED

            );


        }







        this.online =
            false;



        this.initialized =
            false;





        this.lifecycle.transition(
            "kernel",
            LifecycleState.STOPPED
        );



        this.health.update(
            "kernel",
            HealthStatus.UNKNOWN
        );





        this.eventBus.emit(
            "kernel.shutdown"
        );





        console.log(
            "🛑 Kernel shutdown complete"
        );


    }









    getContext():

    KernelContext {


        return this.context;


    }









    isOnline():

    boolean {


        return this.online;


    }









    getState(){


        return {


            online:

                this.online,



            uptime:

                this.getUptime(),



            health:

                this.health
                    .getSystemHealth(),



            lifecycle:

                this.lifecycle
                    .getState("kernel"),



            services:

                this.registry
                    .list()
                    .map(
                        service =>
                            service.id
                    )

        };


    }









    getUptime():

    number {



        if(!this.startedAt){


            return 0;

        }



        return (

            Date.now()

            -

            this.startedAt

        );


    }



}
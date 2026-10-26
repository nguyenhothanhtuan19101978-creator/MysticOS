// src/core/kernel/Kernel.ts


import { EventBus } from "./EventBus";
import { ServiceRegistry } from "./ServiceRegistry";

import type {
    IService,
    IKernel,
} from "./types";





export class Kernel implements IKernel {



    private static instance:
        Kernel | null = null;



    public readonly eventBus:
        EventBus;



    private readonly registry:
        ServiceRegistry;



    private startedAt:
        number | null = null;



    private online =
        false;



    private initialized =
        false;







    /**
     * Singleton access
     */
    public static getInstance(): Kernel {


        if(!Kernel.instance){


            Kernel.instance =
                new Kernel();

        }



        return Kernel.instance;

    }







    /**
     * Private constructor
     */
    private constructor(){


        console.log(
            "🔥 KERNEL CREATED"
        );



        this.eventBus =
            new EventBus();



        this.registry =
            new ServiceRegistry();


    }







    /**
     * Register service
     */
    register(
        service:IService
    ):void{


        this.registry.register(
            service
        );

    }







    /**
     * Get service
     */
    get<T extends IService>(
        id:string
    ):T{


        console.log(
            "REQUEST SERVICE:",
            id
        );



        return this.registry.get<T>(
            id
        );

    }







    /**
     * Initialize
     */
    async initialize():Promise<void>{


        if(this.initialized){


            console.log(
                "⚠ Kernel already initialized"
            );


            return;

        }





        console.log(
            "⚙ Initializing services..."
        );



        for(
            const service
            of this.registry.list()
        ){


            await service.initialize();


        }



        this.initialized = true;



        this.eventBus.emit(
            "kernel.initialized"
        );


    }







    /**
     * Start
     */
    async start():Promise<void>{


        if(this.online){


            console.log(
                "⚠ Kernel already online"
            );


            return;

        }



        console.log(
            "🚀 Starting services..."
        );



        for(
            const service
            of this.registry.list()
        ){


            await service.start();

        }



        this.startedAt =
            Date.now();



        this.online = true;



        this.eventBus.emit(
            "kernel.started"
        );


    }







    /**
     * Boot Kernel
     */
    async boot():Promise<void>{


        await this.initialize();


        await this.start();


    }







    /**
     * RuntimeService detector
     *
     * MCK-002.1.7.3.3
     */
    private getRuntimeService():
        IService | undefined
    {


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







    /**
     * Shutdown
     *
     * Runtime aware orchestration
     */
    async shutdown():Promise<void>{



        console.log(
            "🛑 Kernel shutdown starting..."
        );



        /**
         * 1.
         * Runtime Layer shutdown first
         */
        const runtime =
            this.getRuntimeService();



        if(runtime){


            console.log(
                "🧠 Shutting down Runtime Layer..."
            );



            await runtime.stop();



            await runtime.dispose();


        }







        /**
         * 2.
         * Other services shutdown
         */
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


        }







        this.online =
            false;



        this.initialized =
            false;



        this.eventBus.emit(
            "kernel.shutdown"
        );



        console.log(
            "🛑 Kernel shutdown complete"
        );


    }







    /**
     * Status
     */
    isOnline():boolean{


        return this.online;


    }







    /**
     * Snapshot
     */
    getState(){


        return {


            online:
                this.online,

            health:
                this.online ? "HEALTHY" : "OFFLINE",

            lifecycle:
                this.online
                    ? "RUNNING"
                    : this.initialized
                      ? "INITIALIZED"
                      : "STOPPED",

            uptime:
                this.getUptime(),



            services:
                this.registry
                    .list()
                    .map(
                        service =>
                            service.id
                    )


        };


    }







    /**
     * Uptime
     */
    getUptime():number{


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
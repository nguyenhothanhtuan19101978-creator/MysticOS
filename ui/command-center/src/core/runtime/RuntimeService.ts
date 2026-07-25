// src/core/runtime/RuntimeService.ts


import {
    kernel
} from "../kernel";


import type {
    IService
} from "../kernel/types";


import {
    RuntimeRegistry
} from "./RuntimeRegistry";





export class RuntimeService
implements IService {



    public readonly id =
        "runtime";



    private active =
        false;



    private initialized =
        false;



    private readonly registry:
        RuntimeRegistry;




    /**
     * Runtime Service Bridge
     */
    constructor(
        registry?: RuntimeRegistry
    ){

        this.registry =
            registry
            ??
            new RuntimeRegistry();

    }







    /**
     * Prepare runtime resources
     */
    async initialize(): Promise<void>{


        if(this.initialized){

            return;

        }


        console.log(
            "⚙ Runtime Service Initializing..."
        );


        this.initialized = true;


    }







    /**
     * Start runtime layer
     */
    async start(): Promise<void>{


        if(this.active){

            return;

        }



        console.log(
            "🚀 Runtime Service Starting..."
        );



        await this.registry.initializeAll();


        await this.registry.startAll();



        this.active = true;



        console.log(
            "🧠 Runtime Service Online"
        );

    }







    /**
     * Stop runtime layer
     */
    async stop(): Promise<void>{


        if(!this.active){

            return;

        }



        console.log(
            "⛔ Runtime Service Stopping..."
        );



        await this.registry.stopAll();



        this.active = false;



        console.log(
            "⛔ Runtime Service Stopped"
        );

    }







    /**
     * Dispose runtime resources
     *
     * MCK-002.1.7.3.1
     */
    async dispose(): Promise<void>{


        console.log(
            "🧹 Runtime Service Disposing..."
        );



        await this.registry.disposeAll();



        this.initialized = false;



        console.log(
            "🧹 Runtime Resources Released"
        );

    }







    isActive(){

        return this.active;

    }







    status(){


        return {


            runtime:
                this.active
                ?
                "ONLINE"
                :
                "OFFLINE",



            kernel:
                kernel.isOnline()
                ?
                "ONLINE"
                :
                "OFFLINE",



            runtimes:
                this.registry.stats()


        };

    }


}




export const runtimeService =
    new RuntimeService();
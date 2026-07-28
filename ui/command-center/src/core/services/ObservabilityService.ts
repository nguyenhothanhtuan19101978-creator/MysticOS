// src/core/services/ObservabilityService.ts


import type {
    IService
} from "../kernel/types";


import type {
    Kernel
} from "../kernel/Kernel";


import {
    RuntimeService
} from "./RuntimeService";


import {
    WorldService
} from "./WorldService";



import {
    RuntimeObserver
} from "../observability";




export class ObservabilityService
implements IService {



    id =
    "observability";



    private kernel:
        Kernel;



    private runtime:
        RuntimeService;



    private world:
        WorldService;



    private observer:
        RuntimeObserver;



    constructor(

        kernel:Kernel,

        runtime:RuntimeService,

        world:WorldService

    ){


        this.kernel =
            kernel;



        this.runtime =
            runtime;



        this.world =
            world;



        this.observer =

            new RuntimeObserver(

                this.kernel,

                this.runtime,

                this.world

            );


    }







    async initialize():

    Promise<void>{


        console.log(
            "📊 ObservabilityService Initializing..."
        );



        this.observer.initialize();



        console.log(
            "📊 ObservabilityService READY"
        );


    }







    async start():

    Promise<void>{


        console.log(
            "📊 Observability Monitoring STARTED"
        );


        this.observer.start();


    }







    async stop():

    Promise<void>{


        this.observer.stop();


        console.log(
            "📊 Observability Monitoring STOPPED"
        );


    }







    async dispose():

    Promise<void>{


    }







    getObserver(){

        return this.observer;

    }



}
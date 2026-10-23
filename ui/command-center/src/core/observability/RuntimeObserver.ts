// src/core/observability/RuntimeObserver.ts


import type {
    Kernel
} from "../kernel/Kernel";


import type {
    RuntimeService
} from "../services/RuntimeService";


import type {
    WorldService
} from "../services/WorldService";



export interface RuntimeSnapshot {


    timestamp:number;


    kernelOnline:boolean;


    worlds:number;


    runtimeReady:boolean;


}





export class RuntimeObserver {



    private kernel:
        Kernel;



    private runtime:
        RuntimeService;



    private world:
        WorldService;



    private active =
        false;



    private snapshot:
        RuntimeSnapshot;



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



        this.snapshot = {

            timestamp:
                Date.now(),

            kernelOnline:
                false,

            worlds:
                0,

            runtimeReady:
                false

        };


    }







    initialize():

    void {


        console.log(
            "👁 Runtime Observer Initializing..."
        );



        this.collect();



        console.log(
            "👁 Runtime Observer READY"
        );


    }







    start():

    void {


        if(this.active){

            return;

        }



        this.active =
            true;



        this.collect();



        console.log(
            "👁 Runtime Observer ONLINE"
        );


    }







    stop():

    void {


        this.active =
            false;



        console.log(
            "👁 Runtime Observer STOPPED"
        );


    }







    collect():

    RuntimeSnapshot {



        this.snapshot = {


            timestamp:
                Date.now(),



            kernelOnline:

                this.kernel.isOnline(),



            worlds:

                this.world
                    .listWorlds()
                    .length,



            runtimeReady:

                !!this.runtime
                    .getRuntime()


        };



        return this.snapshot;


    }







    getSnapshot():

    RuntimeSnapshot {


        return this.snapshot;


    }







    isActive():

    boolean {


        return this.active;


    }


}
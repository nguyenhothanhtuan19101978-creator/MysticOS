// src/core/runtime/RuntimeRegistry.ts


import type {
    RuntimeInstance
} from "./RuntimeTypes";


import type {
    RuntimeState
} from "./RuntimeDescriptor";


import type {
    RuntimeHealthReport
} from "./RuntimeHealthMonitor";


import {
    RuntimeHealthMonitor
} from "./RuntimeHealthMonitor";


import {
    RuntimeDependencyGraph
} from "./RuntimeDependencyGraph";







export interface RuntimeHealth {


    id:string;


    name:string;


    version:string;


    state:RuntimeState;


    enabled:boolean;


    autoStart:boolean;

}







export class RuntimeRegistry {



    private readonly runtimes =
        new Map<string, RuntimeInstance>();



    private readonly healthMonitor:
        RuntimeHealthMonitor;







    constructor(){


        this.healthMonitor =
            new RuntimeHealthMonitor();

    }







    /**
     * Register runtime
     */
    register(
        runtime: RuntimeInstance
    ):void{


        const id =
            runtime.descriptor.id;



        if(
            this.runtimes.has(id)
        ){

            throw new Error(
                `Runtime '${id}' already registered.`
            );

        }



        this.runtimes.set(
            id,
            runtime
        );



        this.healthMonitor.register(
            runtime
        );

    }







    /**
     * Get runtime
     */
    get(
        id:string
    ):
    RuntimeInstance | undefined{


        return this.runtimes.get(
            id
        );

    }







    /**
     * Check runtime
     */
    has(
        id:string
    ):boolean{


        return this.runtimes.has(
            id
        );

    }







    /**
     * List runtimes
     */
    list():
    RuntimeInstance[]{


        return Array.from(
            this.runtimes.values()
        );

    }







    /**
     * Remove runtime
     */
    unregister(
        id:string
    ):boolean{


        this.healthMonitor.unregister(
            id
        );


        return this.runtimes.delete(
            id
        );

    }







    /**
     * Count
     */
    count():number{


        return this.runtimes.size;

    }







    /**
     * Clear
     */
    clear():void{


        this.runtimes.clear();


    }







    /**
     * Resolve dependency order
     */
    resolveBootOrder():
    RuntimeInstance[]{


        const graph =
            new RuntimeDependencyGraph();




        for(
            const runtime
            of this.runtimes.values()
        ){


            graph.register(
                runtime
            );


        }



        return graph.resolveOrder();

    }







    /**
     * Initialize all runtimes
     */
    async initializeAll():
    Promise<void>{



        const runtimes =
            this.resolveBootOrder()
                .sort(
                    (a,b)=>
                    a.descriptor.priority
                    -
                    b.descriptor.priority
                );




        for(
            const runtime
            of runtimes
        ){



            if(
                !runtime.descriptor.enabled
            ){

                continue;

            }



            await runtime.initialize();



            runtime.descriptor.state =
                "INITIALIZED";

        }


    }







    /**
     * Start all runtimes
     */
    async startAll():
    Promise<void>{


        const runtimes =
            this.resolveBootOrder()
                .sort(
                    (a,b)=>
                    a.descriptor.priority
                    -
                    b.descriptor.priority
                );



        for(
            const runtime
            of runtimes
        ){


            if(
                !runtime.descriptor.enabled
                ||
                !runtime.descriptor.autoStart
            ){

                continue;

            }



            await runtime.start();



            runtime.descriptor.state =
                "RUNNING";

        }


    }







    /**
     * Stop all runtimes
     */
    async stopAll():
    Promise<void>{



        const runtimes =
            this.resolveBootOrder()
                .sort(
                    (a,b)=>
                    b.descriptor.priority
                    -
                    a.descriptor.priority
                );



        for(
            const runtime
            of runtimes
        ){



            await runtime.stop();



            runtime.descriptor.state =
                "STOPPED";


        }


    }







    /**
     * Dispose all runtimes
     */
    async disposeAll():
    Promise<void>{



        const runtimes =
            this.resolveBootOrder()
                .sort(
                    (a,b)=>
                    b.descriptor.priority
                    -
                    a.descriptor.priority
                );



        for(
            const runtime
            of runtimes
        ){


            await runtime.stop();



            await runtime.dispose();



            runtime.descriptor.state =
                "STOPPED";


        }


    }







    /**
     * Restart runtime
     */
    async restart(
        id:string
    ):
    Promise<void>{


        const runtime =
            this.get(id);



        if(!runtime){


            throw new Error(
                `Runtime '${id}' not found.`
            );

        }



        await runtime.stop();



        runtime.descriptor.state =
            "STOPPED";



        await runtime.start();



        runtime.descriptor.state =
            "RUNNING";


    }







    /**
     * Runtime health
     */
    health():
    RuntimeHealth[]{


        return this.list().map(

            runtime => ({


                id:
                    runtime.descriptor.id,


                name:
                    runtime.descriptor.name,


                version:
                    runtime.descriptor.version,


                state:
                    runtime.descriptor.state,


                enabled:
                    runtime.descriptor.enabled,


                autoStart:
                    runtime.descriptor.autoStart


            })

        );

    }







    /**
     * Detailed health reports
     */
    healthReports():
    RuntimeHealthReport[]{


        return this.healthMonitor
            .checkAll();

    }







    /**
     * Health statistics
     */
    healthStats(){


        return this.healthMonitor
            .stats();

    }







    /**
     * Runtime statistics
     */
    stats(){


        const health =
            this.health();



        return {


            total:
                health.length,



            running:
                health.filter(
                    r =>
                    r.state === "RUNNING"
                ).length,



            initialized:
                health.filter(
                    r =>
                    r.state === "INITIALIZED"
                ).length,



            stopped:
                health.filter(
                    r =>
                    r.state === "STOPPED"
                ).length,



            error:
                health.filter(
                    r =>
                    r.state === "ERROR"
                ).length

        };


    }


}

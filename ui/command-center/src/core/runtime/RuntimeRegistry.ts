// src/core/runtime/RuntimeRegistry.ts


import type {
    RuntimeInstance
} from "./RuntimeTypes";


import type {
    RuntimeState
} from "./RuntimeDescriptor";


import {
    RuntimeDependencyGraph
} from "./RuntimeDependencyGraph";





export interface RuntimeHealth {

    id: string;

    name: string;

    version: string;

    state: RuntimeState;

    enabled: boolean;

    autoStart: boolean;

}







export class RuntimeRegistry {


    private readonly runtimes =
        new Map<string, RuntimeInstance>();







    /**
     * Register runtime
     */
    register(
        runtime: RuntimeInstance
    ): void {


        const id =
            runtime.descriptor.id;



        if (
            this.runtimes.has(id)
        ) {


            throw new Error(
                `Runtime '${id}' already registered.`
            );

        }



        this.runtimes.set(
            id,
            runtime
        );

    }







    /**
     * Get runtime
     */
    get(
        id: string
    ): RuntimeInstance | undefined {


        return this.runtimes.get(id);

    }







    /**
     * Check runtime
     */
    has(
        id: string
    ): boolean {


        return this.runtimes.has(id);

    }







    /**
     * List runtimes
     */
    list(): RuntimeInstance[] {


        return Array.from(
            this.runtimes.values()
        );

    }







    /**
     * Remove runtime
     */
    unregister(
        id:string
    ): boolean {


        return this.runtimes.delete(id);

    }







    /**
     * Count runtimes
     */
    count(): number {


        return this.runtimes.size;

    }







    /**
     * Clear runtimes
     */
    clear(): void {


        this.runtimes.clear();

    }







    /**
     * Resolve runtime dependency order
     */
    resolveBootOrder(): RuntimeInstance[] {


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
     *
     * MCK-002.1.6.1
     */
    async initializeAll(): Promise<void> {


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
     *
     * MCK-002.1.6.2
     */
    async startAll(): Promise<void> {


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
     *
     * MCK-002.1.6.3
     */
    async stopAll(): Promise<void> {


        const runtimes =
            this.resolveBootOrder()
                .sort(
                    (a,b)=>
                        a.descriptor.priority
                        -
                        b.descriptor.priority
                )
                .reverse();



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
     *
     * Resource cleanup lifecycle
     *
     * MCK-002.1.7.2
     */
    async disposeAll(): Promise<void> {


        const runtimes =
            this.resolveBootOrder()
                .sort(
                    (a,b)=>
                        a.descriptor.priority
                        -
                        b.descriptor.priority
                )
                .reverse();



        for(
            const runtime
            of runtimes
        ){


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
    ):Promise<void>{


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
    health(): RuntimeHealth[] {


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
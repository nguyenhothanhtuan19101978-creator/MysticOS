// src/core/runtime/RuntimeHealthMonitor.ts


import type {
    RuntimeState
} from "./RuntimeDescriptor";


import type {
    RuntimeInstance
} from "./RuntimeTypes";







/**
 * Runtime health status
 */
export type RuntimeHealthStatus =
    | "HEALTHY"
    | "WARNING"
    | "ERROR";







/**
 * Runtime Health Report
 */
export interface RuntimeHealthReport {


    id: string;


    name: string;


    version: string;


    state: RuntimeState;


    healthy: boolean;


    status: RuntimeHealthStatus;


    enabled: boolean;


    autoStart: boolean;


    checkedAt: number;

}







/**
 * Runtime Health Monitor
 *
 * Responsible for observing
 * runtime lifecycle state.
 */
export class RuntimeHealthMonitor {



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



        this.runtimes.set(
            id,
            runtime
        );

    }







    /**
     * Remove runtime
     */
    unregister(
        id: string
    ): boolean {


        return this.runtimes.delete(
            id
        );

    }







    /**
     * Get runtime health
     */
    check(
        id: string
    ): RuntimeHealthReport | undefined {


        const runtime =
            this.runtimes.get(id);



        if(!runtime){

            return undefined;

        }



        return this.createReport(
            runtime
        );

    }







    /**
     * Check all runtimes
     */
    checkAll(): RuntimeHealthReport[] {


        return Array.from(
            this.runtimes.values()
        )
        .map(
            runtime =>
                this.createReport(
                    runtime
                )
        );

    }







    /**
     * Create health report
     */
    private createReport(
        runtime: RuntimeInstance
    ): RuntimeHealthReport {


        const state =
            runtime.descriptor.state;



        const healthy =
            state === "RUNNING"
            ||
            state === "INITIALIZED";



        let status:
            RuntimeHealthStatus;



        if(state === "ERROR"){


            status =
                "ERROR";


        }
        else if(!healthy){


            status =
                "WARNING";


        }
        else{


            status =
                "HEALTHY";

        }






        return {


            id:
                runtime.descriptor.id,



            name:
                runtime.descriptor.name,



            version:
                runtime.descriptor.version,



            state,



            healthy,



            status,



            enabled:
                runtime.descriptor.enabled,



            autoStart:
                runtime.descriptor.autoStart,



            checkedAt:
                Date.now()


        };

    }







    /**
     * Statistics
     */
    stats(){


        const reports =
            this.checkAll();



        return {


            total:
                reports.length,



            healthy:
                reports.filter(
                    r =>
                    r.status === "HEALTHY"
                ).length,



            warning:
                reports.filter(
                    r =>
                    r.status === "WARNING"
                ).length,



            error:
                reports.filter(
                    r =>
                    r.status === "ERROR"
                ).length


        };

    }


}

export interface MysticRuntimeSurface {


    status:

        string;



    health:

        string;



    lifecycle:

        string;



    services:

        string[];

}



export function adaptRuntimeSurface(

    runtime:any

): MysticRuntimeSurface {


    return {


        status:

            runtime.status ?? "UNKNOWN",



        health:

            runtime.health ?? "UNKNOWN",



        lifecycle:

            runtime.lifecycle ?? "UNKNOWN",



        services:

            runtime.services ?? []

    };

}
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

    runtime: { status?: string | null; health?: string | null; lifecycle?: string | null; services?: string[] | null }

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
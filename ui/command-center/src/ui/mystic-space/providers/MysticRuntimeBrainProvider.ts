// MysticRuntimeBrainProvider

import {
runtimeService
}
from "../../../core/services";


export interface MysticRuntimeBrainState {

    status:
        string;


    health:
        unknown;


    services:
        number;


    worlds:
        number;


    currentWorld:
        string | null;

}



export function getMysticRuntimeBrain():
MysticRuntimeBrainState {


    const runtime =
        runtimeService.getRuntime();



    if(!runtime){


        return {

            status:
                "OFFLINE",

            health:
                "UNAVAILABLE",

            services:
                0,

            worlds:
                0,

            currentWorld:
                null

        };

    }



    const worldService =
        runtime.getWorldService();



    const worlds =
        worldService?.listWorlds?.()
        ??
        [];



    const currentWorld =
        worldService?.getCurrentWorld?.()
        ??
        null;



    return {


        status:

            "ONLINE",



        health:

            "AVAILABLE",



        services:

            worlds.length,



        worlds:

            worlds.length,



        currentWorld:

            currentWorld?.id
            ??
            currentWorld?.name
            ??
            null


    };

}
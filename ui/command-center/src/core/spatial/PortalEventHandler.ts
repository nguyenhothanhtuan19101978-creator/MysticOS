// src/core/spatial/PortalEventHandler.ts


import {
    portalTravel
}
from "./PortalTravel";


import {
    portalTransition
}
from "./PortalTransition";


import {
    spatialWorldLoader
}
from "../world";


import {
    spawnService
}
from "../spawn";

import {
    cameraService
}
from "../camera";





class PortalEventHandler {



    async enterPortal(
        portalId:string
    ){


        console.log(
            "🚪 Enter Portal:",
            portalId
        );



        /*
        ==============================
        PORTAL TRANSITION START
        ==============================
        */


        portalTransition.start();



        await this.delay(
            300
        );



        portalTransition.loading();




        /*
        ==============================
        PORTAL TRAVEL
        ==============================
        */


        const result =

            portalTravel.travel(
                portalId
            );




        let spawn = null;




        /*
        ==============================
        WORLD LOAD
        ==============================
        */


        if(
            result.success &&
            result.target
        ){



            const world =

                await spatialWorldLoader.load(
                    result.target
                );



            console.log(
                "🌎 World Loaded:",
                world
            );




            /*
            ==============================
            USER SPAWN
            ==============================
            */


            spawn =

                spawnService.spawn(
                    result.target
                );
    cameraService.attach(
    result.target
);



            console.log(
                "👤 Spawn User:",
                spawn
            );


        }




        /*
        ==============================
        ARRIVAL COMPLETE
        ==============================
        */


        portalTransition.complete();



        return {


            ...result,


            spawn



        };


    }





    private delay(
        ms:number
    ):Promise<void>{


        return new Promise(

            resolve =>

            setTimeout(
                resolve,
                ms
            )

        );


    }




}




export const portalEventHandler =

    new PortalEventHandler();
// src/core/observability/WorldMetrics.ts


import type {
    WorldService
} from "../services";



export interface WorldSnapshot {


    total:number;


    online:string[];


    current:string | null;


    timestamp:number;


}





export class WorldMetrics {



    private worldService:WorldService;



    constructor(
        worldService:WorldService
    ){

        this.worldService = worldService;

    }





    getSnapshot():WorldSnapshot {



        const worlds =

            this.worldService.listWorlds();




        const online =

            worlds

            .filter(
                world =>
                    world.state === "online"
            )

            .map(
                world =>
                    world.id
            );





        const current =

            this.worldService
                .getCurrentWorld();






        return {


            total:

                worlds.length,



            online,



            current:

                current

                ?

                current.id

                :

                null,



            timestamp:

                Date.now()


        };


    }



}
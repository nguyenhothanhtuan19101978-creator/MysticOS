// src/core/intelligence/runtime/WorldMonitor.ts


import {
    worldService
} from "../../services";



export interface WorldRuntimeStatus {


    total:number;


    worlds:{
        id:string;
        name:string;
        state:string;
    }[];

}



export class WorldMonitor {



    inspect():
    WorldRuntimeStatus {


        const worlds =
            worldService.listWorlds();



        return {


            total:
                worlds.length,



            worlds:
                worlds.map(
                    (world:any)=>({


                        id:
                            world.id,


                        name:
                            world.name,


                        state:
                            world.state


                    })
                )


        };


    }


}
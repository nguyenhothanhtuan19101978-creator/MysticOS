// src/core/world/SpatialWorldLoader.ts


import {
    worldService
}
from "../services";



import type {
    World
}
from "./World";



export class SpatialWorldLoader {



    async load(
        id:string
    ):Promise<World | null>{


        console.log(
            "🌌 Loading World:",
            id
        );



        const world =

            worldService
            .getWorld(id);



        if(!world){


            console.warn(
                "🌑 World not found:",
                id
            );


            return null;

        }



        await this.initialize(
            world
        );



        return world;


    }





    private async initialize(
        world:World
    ):Promise<void>{


        console.log(

            "✨ Initializing World:",

            world.id

        );



        await new Promise<void>(

            resolve =>

            setTimeout(
                resolve,
                300
            )

        );



        console.log(

            "🌎 World Ready:",

            world.id

        );


    }



}



export const spatialWorldLoader =

    new SpatialWorldLoader();
// src/core/world/WorldRenderer.ts


import type {
    WorldService
} from "../services/WorldService";



export class WorldRenderer {


    private world:
        WorldService;



    constructor(
        world: WorldService
    ){

        this.world = world;

    }



    render(){


        const current =
            this.world.getCurrentWorld();



        return {


            id:
            current?.id,


            name:
            current?.name,


            description:
            current?.description,


            type:
            current?.type,


            state:
            current?.state


        };


    }



}
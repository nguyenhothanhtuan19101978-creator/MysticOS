// src/core/world/WorldManager.ts


import type { World } from "./World";



export class WorldManager {



    private worlds:
        Map<string, World>;



    private currentWorld:
        World | null;



    constructor(){


        this.worlds =
            new Map();



        this.currentWorld =
            null;


    }



    /**
     * Register new world
     */
    register(
        world: World
    ): void {


        this.worlds.set(
            world.id,
            world
        );


        console.log(
            "🌍 World Registered:",
            world.name
        );


    }



    /**
     * Get world
     */
    getWorld(
        id:string
    ): World | undefined {


        return this.worlds.get(
            id
        );

    }



    /**
     * Enter world
     */
    enterWorld(
        id:string
    ): void {


        const world =
            this.worlds.get(id);



        if(!world){

            throw new Error(
                `World not found: ${id}`
            );

        }



        this.currentWorld =
            world;



        world.state =
            "online";



        console.log(
            "🚪 Entering World:",
            world.name
        );


    }



    /**
     * Current active world
     */
    getCurrentWorld():

        World | null {


        return this.currentWorld;


    }



    /**
     * List worlds
     */
    list():

        World[] {


        return Array.from(
            this.worlds.values()
        );


    }



    /**
     * Remove world
     */
    remove(
        id:string
    ):void {


        this.worlds.delete(
            id
        );


    }


}
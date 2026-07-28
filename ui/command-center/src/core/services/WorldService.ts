// src/core/services/WorldService.ts


import type {
    IService
} from "../kernel/types";


import {
    WorldManager
} from "../world/WorldManager";


import {
    getDefaultWorlds
} from "../world/registerWorld";


import type {
    World
} from "../world/World";





export class WorldService
implements IService {



    id = "world";



    private manager:
        WorldManager;





    constructor(){


        this.manager =
            new WorldManager();


    }





    async initialize():
        Promise<void> {


        console.log(
            "🌍 WorldService Initializing..."
        );



        const worlds:
            World[] =
            getDefaultWorlds();





        for(
            const world of worlds
        ){


            this.manager.register(
                world
            );


        }






        console.log(
            "🌍 World Registry READY:",
            worlds.length,
            "worlds"
        );



    }





    async start():
        Promise<void> {


        console.log(
            "🌍 WorldService STARTED"
        );


    }





    async stop():
        Promise<void> {


        console.log(
            "🌍 WorldService STOPPED"
        );


    }





    async dispose():
        Promise<void> {


        console.log(
            "🌍 WorldService DISPOSED"
        );


    }





    /**
     * Register World manually
     */
    registerWorld(
        world: World
    ): void {


        this.manager.register(
            world
        );


    }





    /**
     * Enter World
     */
    enterWorld(
        id:string
    ): void {


        this.manager.enterWorld(
            id
        );


    }





    /**
     * Get World
     */
    getWorld(
        id:string
    ){


        return this.manager.getWorld(
            id
        );


    }





    /**
     * Current active World
     */
    getCurrentWorld(){


        return this.manager.getCurrentWorld();


    }





    /**
     * List Worlds
     */
    listWorlds(){


        return this.manager.list();


    }


}





/**
 * Compatibility export
 *
 * Used by legacy runtime adapters
 */
export const worldService =
    new WorldService();
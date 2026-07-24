// src/core/services/WorldService.ts


import type { IService } from "../kernel/types";

import {
    WorldManager
} from "../world/WorldManager";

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


        console.log(
            "🌍 WorldService READY"
        );

    }



    async start():
        Promise<void> {


    }



    async stop():
        Promise<void> {


    }



    async dispose():
        Promise<void> {


    }



    /**
     * Register World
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
     * Current World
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
export const worldService =
    new WorldService();
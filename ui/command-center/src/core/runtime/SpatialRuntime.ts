// src/core/runtime/SpatialRuntime.ts


import type { Kernel } from "../kernel/Kernel";
import type { WorldService } from "../services/WorldService";



export class SpatialRuntime {


    private kernel: Kernel;



    private worldService: WorldService | null = null;



    constructor(
        kernel: Kernel
    ){

        this.kernel = kernel;

    }



    /**
     * Initialize Spatial Runtime
     */
    async initialize(): Promise<void>{


        console.log(
            "ðŸŒ€ SpatialRuntime Initializing..."
        );



        this.worldService =
            this.kernel.get<WorldService>(
                "world"
            );



        console.log(
            "ðŸŒ World Service Connected:",
            this.worldService
        );



        console.log(
            "ðŸŒ€ SpatialRuntime READY"
        );


    }



    /**
     * Enter another world
     */
    enterWorld(
        worldId: string
    ): void{


        if(!this.worldService){

            throw new Error(
                "WorldService unavailable"
            );

        }



        if(
            typeof this.worldService.enterWorld ===
            "function"
        ){

            this.worldService.enterWorld(
                worldId
            );

        }


    }



    /**
     * Get current world
     */
    getCurrentWorld(){


        if(!this.worldService){

            return null;

        }



        if(
            typeof this.worldService.getCurrentWorld ===
            "function"
        ){

            return this.worldService.getCurrentWorld();

        }



        return null;

    }



    /**
     * Get world service
     */
    getWorldService(){


        return this.worldService;

    }



    /**
     * Shutdown
     */
    async dispose(): Promise<void>{


        this.worldService = null;


        console.log(
            "ðŸŒ€ SpatialRuntime DISPOSED"
        );


    }


}

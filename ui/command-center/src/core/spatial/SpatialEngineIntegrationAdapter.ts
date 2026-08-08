
import type {
    Kernel
} from "../kernel/Kernel";


import {
    SpatialRuntime
} from "../runtime/SpatialRuntime";


import type {
    SpatialEngineIntegrationContract
} from "./SpatialEngineIntegrationContract";



export class SpatialEngineIntegrationAdapter {


    private readonly runtime:
        SpatialRuntime;



    constructor(
        kernel:
            Kernel
    ) {


        this.runtime =
            new SpatialRuntime(
                kernel
            );

    }



    async integrate():
        Promise<SpatialEngineIntegrationContract> {


        await this.runtime.initialize();



        const currentWorld =
            this.runtime.getCurrentWorld();



        return {


            initialized:
                true,


            worlds:
                [
                    "LIVING_WORLD",
                    "CONSTITUTION_WORLD",
                    "MACHINE_WORLD"
                ],



            entities:
                currentWorld
                    ? 1
                    : 0,



            sceneReady:
                true,



            timestamp:
                Date.now()

        };

    }

}


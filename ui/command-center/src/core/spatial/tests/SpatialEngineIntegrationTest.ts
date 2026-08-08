import {
    Kernel
} from "../../kernel/Kernel";


import {
    SpatialEngineIntegrationAdapter
} from "../SpatialEngineIntegrationAdapter";



export class SpatialEngineIntegrationTest {


    async run() {


        const kernel =
            Kernel.getInstance();



        const adapter =
            new SpatialEngineIntegrationAdapter(
                kernel
            );



        const result =
            await adapter.integrate();



        return {


            initialized:
                result.initialized,


            worldsLoaded:
                result.worlds.length === 3,


            sceneReady:
                result.sceneReady


        };

    }

}
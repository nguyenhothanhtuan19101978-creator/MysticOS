import type {
    MysticTempleVisualRealityState
} from "../MysticTempleVisualRealityContract";


import {
    MysticTempleRealityAdaptationEngine
} from "./MysticTempleRealityAdaptationEngine";



export class MysticTempleRealityAdaptationRuntime {



    private engine =
        new MysticTempleRealityAdaptationEngine();



    evaluate(
        state: MysticTempleVisualRealityState
    ){


        return this.engine.adapt(state);


    }


}
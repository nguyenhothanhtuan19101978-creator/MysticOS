import {

    MysticRealityContextProjectionEngine

} from "./MysticRealityContextProjectionEngine";


import type {

    RealityContextObservationInput

} from "./MysticRealityContextAwarenessContract";



export class MysticRealityContextAwarenessRuntime {


    private engine =
        new MysticRealityContextProjectionEngine();



    capture(

        input:
        RealityContextObservationInput

    ){

        return this.engine.project(
            input
        );

    }

}
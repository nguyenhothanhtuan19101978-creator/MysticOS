import {

    MysticRealityIntentObservationEngine

} from "./MysticRealityIntentObservationEngine";


import type {

    RealityIntentObservationInput

} from "./MysticRealityIntentObservationContract";



export class MysticRealityIntentObservationRuntime {



    private engine =
        new MysticRealityIntentObservationEngine();



    capture(

        input:
        RealityIntentObservationInput

    ){


        return this.engine.observe(
            input
        );

    }

}
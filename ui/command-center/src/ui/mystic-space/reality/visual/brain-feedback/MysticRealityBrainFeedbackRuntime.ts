import {

    MysticRealityBrainFeedbackProjectionEngine

} from "./MysticRealityBrainFeedbackProjectionEngine";


import type {

    RealityBrainFeedbackInput

} from "./MysticRealityBrainFeedbackContract";



export class MysticRealityBrainFeedbackRuntime {



    private engine =
        new MysticRealityBrainFeedbackProjectionEngine();



    receive(

        input:
        RealityBrainFeedbackInput

    ){

        return this.engine.project(
            input
        );

    }

}
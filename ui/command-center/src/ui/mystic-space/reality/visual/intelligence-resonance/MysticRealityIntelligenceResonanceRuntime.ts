import {

    MysticRealityIntelligenceResonanceEngine

} from "./MysticRealityIntelligenceResonanceEngine";


import type {

    RealityResonanceInput

} from "./MysticRealityIntelligenceResonanceContract";



export class MysticRealityIntelligenceResonanceRuntime {


    private engine =
        new MysticRealityIntelligenceResonanceEngine();



    observe(

        input:
        RealityResonanceInput

    ){

        return this.engine.analyze(
            input
        );

    }

}
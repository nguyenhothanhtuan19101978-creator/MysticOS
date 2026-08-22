import {

    MysticTempleConsciousnessContinuityEngine

} from "./MysticTempleConsciousnessContinuityEngine";


import type {

    MysticCivilizationContinuityInput

} from "./MysticTempleConsciousnessContinuityContract";



export class MysticTempleConsciousnessContinuityRuntime {


    private engine =
        new MysticTempleConsciousnessContinuityEngine();



    evaluate(

        input:
        MysticCivilizationContinuityInput

    ){

        return this.engine.preserve(
            input
        );

    }

}
import {

    MysticTempleRealityReflectionEngine

} from "./MysticTempleRealityReflectionEngine";


import type {

    MysticTempleRealityReflectionInput

} from "./MysticTempleRealityReflectionContract";



export class MysticTempleRealityEvolutionRuntime {


    private engine =
        new MysticTempleRealityReflectionEngine();



    evaluate(

        input:
        MysticTempleRealityReflectionInput

    ){

        return this.engine.reflect(
            input
        );

    }


}
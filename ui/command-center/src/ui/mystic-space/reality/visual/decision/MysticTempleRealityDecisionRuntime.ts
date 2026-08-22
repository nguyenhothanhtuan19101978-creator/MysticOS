import {

    MysticTempleRealityDecisionEngine

} from "./MysticTempleRealityDecisionEngine";


import type {

    MysticTempleRealityDecisionInput

} from "./MysticTempleRealityDecisionContract";



export class MysticTempleRealityDecisionRuntime {



    private engine =
        new MysticTempleRealityDecisionEngine();



    evaluate(

        input:
        MysticTempleRealityDecisionInput

    ){

        return this.engine.decide(input);

    }


}
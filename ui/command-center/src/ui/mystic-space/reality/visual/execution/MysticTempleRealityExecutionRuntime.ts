import {

    MysticTempleRealityExecutionBoundaryEngine

} from "./MysticTempleRealityExecutionBoundaryEngine";


import type {

    MysticTempleRealityExecutionRequest

} from "./MysticTempleRealityExecutionContract";



export class MysticTempleRealityExecutionRuntime {



    private engine =
        new MysticTempleRealityExecutionBoundaryEngine();



    evaluate(

        request:
        MysticTempleRealityExecutionRequest

    ){

        return this.engine.evaluate(request);

    }


}
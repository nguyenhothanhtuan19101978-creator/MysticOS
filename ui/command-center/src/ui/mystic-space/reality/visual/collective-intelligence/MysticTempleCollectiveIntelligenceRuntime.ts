import {

    MysticTempleCollectiveIntelligenceEngine

} from "./MysticTempleCollectiveIntelligenceEngine";


import type {

    CollectiveIntelligenceInput

} from "./MysticTempleCollectiveIntelligenceContract";



export class MysticTempleCollectiveIntelligenceRuntime {


    private engine =
        new MysticTempleCollectiveIntelligenceEngine();



    evaluate(

        input:
        CollectiveIntelligenceInput

    ){

        return this.engine.resonate(
            input
        );

    }

}
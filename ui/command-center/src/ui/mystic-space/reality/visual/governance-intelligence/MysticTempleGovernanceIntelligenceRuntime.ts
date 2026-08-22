import {

    MysticTempleGovernanceIntelligenceEngine

} from "./MysticTempleGovernanceIntelligenceEngine";


import type {

    MysticTempleGovernanceContext

} from "./MysticTempleRealityGovernanceIntelligenceContract";



export class MysticTempleGovernanceIntelligenceRuntime {


    private engine =
        new MysticTempleGovernanceIntelligenceEngine();



    reason(

        context:
        MysticTempleGovernanceContext

    ){

        return this.engine.evaluate(
            context
        );

    }

}
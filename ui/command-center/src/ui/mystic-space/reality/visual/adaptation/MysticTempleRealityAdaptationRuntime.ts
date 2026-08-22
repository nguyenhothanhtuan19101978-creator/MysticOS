import type {
    MysticTempleVisualRealityState
} from "../MysticTempleVisualRealityContract";


import {
    MysticTempleRealityAdaptationEngine
} from "./MysticTempleRealityAdaptationEngine";


import {
    MysticTempleRealityGovernanceRuntime
} from "../governance/MysticTempleRealityGovernanceRuntime";



export class MysticTempleRealityAdaptationRuntime {


    private engine =
        new MysticTempleRealityAdaptationEngine();


    private governance =
        new MysticTempleRealityGovernanceRuntime();



    evaluate(
        state:
        MysticTempleVisualRealityState
    ){


        const adaptation =
            this.engine.adapt(state);



        const decision =
            this.governance.review({

                realityId:
                adaptation.realityId,


                adaptationLevel:
                adaptation.adaptationLevel,


                requestedBy:
                "MYSTIC_BRAIN",


                reason:
                adaptation.reason

            });



        return {

            ...adaptation,

            governance:
            decision

        };


    }


}
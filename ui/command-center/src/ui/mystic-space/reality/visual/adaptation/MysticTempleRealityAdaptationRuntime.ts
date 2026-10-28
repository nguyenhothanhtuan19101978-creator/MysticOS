import type {
    MysticTempleVisualRealityState
} from "../MysticTempleVisualRealityContract";


import {
    MysticTempleRealityAdaptationEngine
} from "./MysticTempleRealityAdaptationEngine";


import {
    MysticTempleRealityGovernanceRuntime
} from "../governance/MysticTempleRealityGovernanceRuntime";


import {
    MysticTempleRealityDecisionRuntime
} from "../decision/MysticTempleRealityDecisionRuntime";



export class MysticTempleRealityAdaptationRuntime {


    private engine =
        new MysticTempleRealityAdaptationEngine();



    private governance =
        new MysticTempleRealityGovernanceRuntime();



    private decision =
        new MysticTempleRealityDecisionRuntime();



    evaluate(
        state:
        MysticTempleVisualRealityState
    ){


        const adaptation =
            this.engine.adapt(state);



        const governance =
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



        const decision =
            this.decision.evaluate({

                realityId:
                adaptation.realityId,


                adaptationLevel:
                adaptation.adaptationLevel,


                governanceApproved:
                governance.approved,


                reason:
                governance.reason

            });



        return {

            ...adaptation,

            governance,

            decision

        };


    }


}
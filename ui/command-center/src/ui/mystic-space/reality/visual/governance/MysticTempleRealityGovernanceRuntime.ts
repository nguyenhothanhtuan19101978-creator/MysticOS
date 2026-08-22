import {

    MysticTempleRealityGovernanceEngine

} from "./MysticTempleRealityGovernanceEngine";


import type {

    MysticTempleRealityGovernanceRequest

} from "./MysticTempleRealityConstitution";



export class MysticTempleRealityGovernanceRuntime {


    private engine =
        new MysticTempleRealityGovernanceEngine();



    review(

        request:
        MysticTempleRealityGovernanceRequest

    ){

        return this.engine.evaluate(request);

    }

}
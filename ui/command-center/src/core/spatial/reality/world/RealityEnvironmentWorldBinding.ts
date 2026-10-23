import {
RealityEnvironmentRuntimeIntegration
}
from "../integration/RealityEnvironmentRuntimeIntegration";


import type {
RealityEnvironmentWorldContext
}
from "./RealityEnvironmentWorldContext";



export class RealityEnvironmentWorldBinding {



    private integration =
        new RealityEnvironmentRuntimeIntegration();



    bind():
    RealityEnvironmentWorldContext {



        const runtime =
            this.integration.initialize();



        return {


            realityId:
                runtime.realityId,


            worldId:
                "mysticos-world",


            awarenessLevel:
                runtime.awarenessLevel,


            bound:true,


            bindingStatus:
                "BOUND"


        };


    }


}

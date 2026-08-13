import {
RealityEnvironmentIntelligenceAdapter
}
from "../../../agent/domain/runtime/intelligence/spatial/RealityEnvironmentIntelligenceAdapter";


import type {
RealityEnvironmentRuntimeState
}
from "./RealityEnvironmentRuntimeState";



export class RealityEnvironmentRuntimeBridge {



    private intelligence =
        new RealityEnvironmentIntelligenceAdapter();



    connect():
    RealityEnvironmentRuntimeState {



        const context =
            this.intelligence.getContext();



        return {


            realityId:
                context.realityId,


            connected:true,


            awarenessLevel:
                context.awarenessLevel,


            runtimeStatus:
                "CONNECTED"


        };


    }


}

import {
RealityEnvironmentRuntimeBridge
}
from "../runtime/RealityEnvironmentRuntimeBridge";


import type {
RealityEnvironmentRuntimeState
}
from "../runtime/RealityEnvironmentRuntimeState";



export class RealityEnvironmentRuntimeIntegration {


    private bridge =
        new RealityEnvironmentRuntimeBridge();



    initialize():
    RealityEnvironmentRuntimeState {


        return this.bridge.connect();


    }



}

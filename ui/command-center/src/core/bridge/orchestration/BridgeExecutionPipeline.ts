import {
    BridgeOrchestrator
}
from "./BridgeOrchestrator";


import type {
    BridgeFlowContext
}
from "./BridgeFlowContext";


export class BridgeExecutionPipeline {


    private orchestrator =
    new BridgeOrchestrator();



    run(
        context:BridgeFlowContext
    ){

        return this.orchestrator.execute(context);

    }


}

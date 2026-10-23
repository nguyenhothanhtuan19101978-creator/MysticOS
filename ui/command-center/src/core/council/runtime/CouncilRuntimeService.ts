import {
    CouncilRuntimeBridge
} from "./CouncilRuntimeBridge";


import type {
    CouncilRuntimeEvent
} from "./CouncilRuntimeBridge";


import {
    CouncilRuntimeContext
} from "./CouncilRuntimeContext";



export class CouncilRuntimeService {


    private bridge:
        CouncilRuntimeBridge;



    private context:
        CouncilRuntimeContext;



    constructor(
        context: CouncilRuntimeContext
    ) {

        this.context = context;

        this.bridge =
            new CouncilRuntimeBridge(
                context
            );

    }



    process(
        event: CouncilRuntimeEvent
    ) {

        this.bridge.receive(
            event
        );

    }



    status() {

        return this.context.get();

    }


}

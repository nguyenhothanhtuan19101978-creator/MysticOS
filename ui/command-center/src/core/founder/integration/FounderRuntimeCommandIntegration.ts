import {
    FounderSovereignRuntimeBridge,
} from "../runtime/FounderSovereignRuntimeBridge";


import type {
    FounderCommandDecision,
} from "../kernel/FounderSovereigntyCommandKernel";


import {
    FounderRuntimeCommandAdapter,
} from "./FounderRuntimeCommandAdapter";


import {
    FounderRuntimeCommandBusBridge
} from "./FounderRuntimeCommandBusBridge";



export class FounderRuntimeCommandIntegration {


    private bridge:
        FounderSovereignRuntimeBridge;


    private adapter:
        FounderRuntimeCommandAdapter;



    constructor() {

        this.bridge =
            new FounderSovereignRuntimeBridge();


        this.adapter =
            new FounderRuntimeCommandAdapter();

    }



    process(

        decision:

            FounderCommandDecision

    ) {



        const execution =

            this.bridge.dispatch(
                decision
            );



        const packet =

            this.adapter.adapt(
                execution
            );



        FounderRuntimeCommandBusBridge.dispatch(
            packet
        );



        return packet;

    }

}
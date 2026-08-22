/**
 * MCK-FOUNDER-DOMAIN-002.2
 *
 * Founder Runtime Command Integration
 *
 * Connects:
 *
 * Founder
 *    |
 * Runtime Bridge
 *    |
 * MysticOS Runtime Intake
 */


import {

    FounderSovereignRuntimeBridge

}
from "../runtime/FounderSovereignRuntimeBridge";


import type {

    FounderCommandDecision

}
from "../kernel/FounderSovereigntyCommandKernel";


import {

    FounderRuntimeCommandAdapter

}
from "./FounderRuntimeCommandAdapter";



export class FounderRuntimeCommandIntegration {



    private bridge:

        FounderSovereignRuntimeBridge;



    private adapter:

        FounderRuntimeCommandAdapter;



    constructor(){


        this.bridge =

            new FounderSovereignRuntimeBridge();



        this.adapter =

            new FounderRuntimeCommandAdapter();


    }



    process(

        decision:

            FounderCommandDecision

    ){


        const execution =

            this.bridge.dispatch(

                decision

            );



        return this.adapter.adapt(

            execution

        );


    }


}
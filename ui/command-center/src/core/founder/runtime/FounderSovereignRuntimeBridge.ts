/**
 * MCK-FOUNDER-DOMAIN-002.1
 *
 * Founder Sovereign Runtime Bridge
 *
 * Bridge:
 *
 * Founder Authority
 *        |
 *        ↓
 * Runtime Intent
 *        |
 *        ↓
 * MysticOS Execution
 */


import type {

    FounderCommandDecision

}
from "../kernel/FounderSovereigntyCommandKernel";


import {

    FounderRuntimeIntentTranslator

}
from "./FounderRuntimeIntentTranslator";


import {

    FounderCommandExecutionRouter

}
from "./FounderCommandExecutionRouter";



export class FounderSovereignRuntimeBridge {



    private translator:

        FounderRuntimeIntentTranslator;



    private router:

        FounderCommandExecutionRouter;



    constructor(){


        this.translator =

            new FounderRuntimeIntentTranslator();



        this.router =

            new FounderCommandExecutionRouter();


    }



    dispatch(

        decision:

            FounderCommandDecision

    ){


        const intent =

            this.translator.translate(

                decision

            );



        return this.router.execute(

            intent

        );


    }


}
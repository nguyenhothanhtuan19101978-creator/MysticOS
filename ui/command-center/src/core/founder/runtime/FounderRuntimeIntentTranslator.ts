/**
 * MCK-FOUNDER-DOMAIN-002.1
 *
 * Founder Intent Translator
 *
 * Responsibility:
 * Founder command
 * ->
 * Runtime intent
 */


import type {

    FounderCommandDecision

}
from "../kernel/FounderSovereigntyCommandKernel";


import type {

    FounderRuntimeIntent

}
from "./FounderRuntimeIntent";



export class FounderRuntimeIntentTranslator {



    translate(

        decision:

            FounderCommandDecision

    ):

        FounderRuntimeIntent {



        if (!decision.accepted) {

            throw new Error(

                "Founder command rejected"

            );

        }



        return {


            source:

                "FOUNDER",


            command:

                decision.command,


            domain:

                decision.domain,


            authority:

                "ABSOLUTE",


            createdAt:

                Date.now()


        };

    }


}
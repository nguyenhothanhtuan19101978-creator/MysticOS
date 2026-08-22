/**
 * MCK-FOUNDER-DOMAIN-002.3
 *
 * Founder → Mystic Brain Gateway
 *
 * First cognition boundary.
 */


import {

    FounderIntentInterpreter

}
from "./FounderIntentInterpreter";


import type {

    FounderRuntimeCommandPacket

}
from "../integration/FounderRuntimeCommandPacket";



export interface MysticBrainIntentRecord {


    source:

        "FOUNDER";


    understoodIntent:

        string;


    domain:

        string;


    timestamp:

        number;

}



export class FounderMysticBrainIntentGateway {



    private interpreter:

        FounderIntentInterpreter;



    constructor(){


        this.interpreter =

            new FounderIntentInterpreter();


    }



    receive(

        packet:

            FounderRuntimeCommandPacket

    ):

        MysticBrainIntentRecord {



        const intent =

            this.interpreter.interpret(

                packet

            );



        return {


            source:

                "FOUNDER",



            understoodIntent:

                intent.intention,



            domain:

                intent.domain,



            timestamp:

                Date.now()


        };

    }


}
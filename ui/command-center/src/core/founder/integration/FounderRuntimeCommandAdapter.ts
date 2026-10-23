/**
 * MCK-FOUNDER-DOMAIN-002.2
 *
 * Founder Runtime Command Adapter
 *
 * Converts bridge execution result
 * into MysticOS runtime packet.
 */


import type {

    FounderRuntimeExecutionResult

}
from "../runtime/FounderCommandExecutionRouter";


import type {

    FounderRuntimeCommandPacket

}
from "./FounderRuntimeCommandPacket";



export class FounderRuntimeCommandAdapter {



    adapt(

        execution:

            FounderRuntimeExecutionResult

    ):

        FounderRuntimeCommandPacket {



        if (!execution.executed) {

            throw new Error(

                "Founder runtime execution rejected"

            );

        }



        return {


            source:

                "FOUNDER",



            command:

                execution.command,



            domain:

                execution.domain,



            authority:

                "FOUNDER",



            timestamp:

                execution.timestamp


        };

    }


}
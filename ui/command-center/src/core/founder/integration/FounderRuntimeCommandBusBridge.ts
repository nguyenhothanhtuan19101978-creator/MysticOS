/**
 * MCK-FOUNDER-DOMAIN-002.3
 *
 * Founder Runtime Command Bus Bridge
 *
 * Connects Founder Runtime Packet
 * into MysticOS RuntimeCommandBus.
 */


import {
    runtimeCommandBus
}
from "../../commands/RuntimeCommandBus";


import type {
    RuntimeCommand
}
from "../../commands/RuntimeCommand";


import type {
    FounderRuntimeCommandPacket
}
from "./FounderRuntimeCommandPacket";



export class FounderRuntimeCommandBusBridge {



    static dispatch(

        packet:

            FounderRuntimeCommandPacket

    ) {



        const command:

            RuntimeCommand = {


            id:

                crypto.randomUUID(),


            type:

                packet.command,


            source:

                packet.source,


            timestamp:

                packet.timestamp,


            payload:

                packet

        };



        return runtimeCommandBus.dispatch(

            command

        );


    }


}
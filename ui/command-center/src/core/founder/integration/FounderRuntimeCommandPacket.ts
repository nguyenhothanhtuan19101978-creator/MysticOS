/**
 * MCK-FOUNDER-DOMAIN-002.2
 *
 * Founder Runtime Command Packet
 *
 * Contract between Founder Runtime
 * and MysticOS intelligence layers.
 */


export interface FounderRuntimeCommandPacket {


    source:

        "FOUNDER";


    command:

        string;


    domain:

        | "CONSTITUTION"
        | "RUNTIME"
        | "EMERGENCY"
        | "COMMAND_CENTER";



    authority:

        "FOUNDER";



    timestamp:

        number;

}
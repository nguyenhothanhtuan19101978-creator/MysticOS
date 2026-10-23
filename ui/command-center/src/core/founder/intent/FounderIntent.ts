/**
 * MCK-FOUNDER-DOMAIN-002.3
 *
 * Founder Intent Contract
 *
 * Represents the meaning behind Founder command.
 */


export type FounderIntentPriority =

    | "LOW"
    | "NORMAL"
    | "CRITICAL";



export interface FounderIntent {


    source:

        "FOUNDER";


    command:

        string;



    intention:

        string;



    domain:

        | "CONSTITUTION"
        | "RUNTIME"
        | "EMERGENCY"
        | "COMMAND_CENTER";



    priority:

        FounderIntentPriority;



    authority:

        "ABSOLUTE";



    timestamp:

        number;


}
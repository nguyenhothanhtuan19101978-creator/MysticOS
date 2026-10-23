/**
 * MCK-FOUNDER-DOMAIN-002.1
 *
 * Founder Runtime Intent Contract
 *
 * Converts Founder Sovereign Command
 * into runtime understandable intent.
 */


export type FounderRuntimeIntentDomain =
    | "CONSTITUTION"
    | "RUNTIME"
    | "EMERGENCY"
    | "COMMAND_CENTER";


export interface FounderRuntimeIntent {


    source:

        "FOUNDER";


    command:

        string;


    domain:

        FounderRuntimeIntentDomain;


    authority:

        "ABSOLUTE";


    createdAt:

        number;

}
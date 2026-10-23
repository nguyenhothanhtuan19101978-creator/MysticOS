/**
 * MCK-FOUNDER-DOMAIN-002.5
 *
 * Founder Reality Execution Contract
 *
 * Defines approved execution boundary.
 */


export type FounderExecutionStatus =

    | "READY"
    | "EXECUTED"
    | "BLOCKED";



export interface FounderRealityExecutionRequest {


    intent:

        string;



    approved:

        boolean;



    authority:

        "FOUNDER";



    timestamp:

        number;

}



export interface FounderRealityExecutionResult {


    status:

        FounderExecutionStatus;



    intent:

        string;



    executionMessage:

        string;



    authority:

        "FOUNDER";



    timestamp:

        number;


}
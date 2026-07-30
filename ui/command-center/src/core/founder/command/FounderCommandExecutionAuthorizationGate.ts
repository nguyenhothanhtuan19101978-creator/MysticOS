import type { FounderCommandGenesis }
from "./FounderIntentCommandGenesis";

import type { CommandRoute }
from "./FounderCommandRoutingGate";


export interface ExecutionAuthorizationResult {

    authorized: boolean;

    reason: string;
}



export class FounderCommandExecutionAuthorizationGate {



    static authorize(
        command: FounderCommandGenesis,
        route: CommandRoute
    ): ExecutionAuthorizationResult {


        if (
            command.commandId !==
            route.commandId
        ) {

            return {

                authorized: false,

                reason:
                    "Command route mismatch"
            };
        }


        if (
            command.authorityLevel !==
            "STRATEGIC"
            &&
            command.authorityLevel !==
            "OPERATIONAL"
        ) {

            return {

                authorized: false,

                reason:
                    "Unknown authority level"
            };
        }


        return {

            authorized: true,

            reason:
                "Execution authorization approved"
        };
    }
}

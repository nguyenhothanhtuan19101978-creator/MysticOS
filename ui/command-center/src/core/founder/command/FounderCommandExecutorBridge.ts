import type { CommandRoute }
from "./FounderCommandRoutingGate";

import type { FounderCommandGenesis }
from "./FounderIntentCommandGenesis";


export interface ExecutorRequest {

    commandId: string;

    executor:
        string;

    intent:
        string;

    timestamp:
        number;
}



export class FounderCommandExecutorBridge {



    static dispatch(
        command: FounderCommandGenesis,
        route: CommandRoute
    ): ExecutorRequest {


        return {

            commandId:
                command.commandId,

            executor:
                route.target,

            intent:
                command.intent,

            timestamp:
                Date.now()
        };
    }
}

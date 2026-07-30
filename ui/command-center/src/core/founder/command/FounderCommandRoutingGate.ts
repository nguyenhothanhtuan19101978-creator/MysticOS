import type { FounderCommandGenesis }
from "./FounderIntentCommandGenesis";


export type ExecutorTarget =

    | "THANH_LONG_DUONG"

    | "THANH_PHUNG_DUONG";



export interface CommandRoute {

    commandId: string;

    target: ExecutorTarget;

    timestamp: number;
}



export class FounderCommandRoutingGate {



    static route(
        command: FounderCommandGenesis
    ): CommandRoute {


        const target =
            command.authorityLevel === "STRATEGIC"

                ? "THANH_LONG_DUONG"

                : "THANH_PHUNG_DUONG";



        return {

            commandId:
                command.commandId,

            target,

            timestamp:
                Date.now()
        };
    }
}

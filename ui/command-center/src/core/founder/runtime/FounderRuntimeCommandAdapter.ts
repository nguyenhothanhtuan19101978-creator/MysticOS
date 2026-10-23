import type { FounderCommand }
from "../authority/FounderCommand";


export interface RuntimeCommand {

    id: string;

    commandType: string;

    payload: string;

    timestamp: number;
}


export class FounderRuntimeCommandAdapter {


    static adapt(
        command: FounderCommand
    ): RuntimeCommand {


        return {

            id: command.id,

            commandType: command.type,

            payload: command.intent,

            timestamp: command.timestamp
        };
    }
}

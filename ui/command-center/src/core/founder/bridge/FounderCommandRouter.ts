import type { FounderCommand }
from "../authority/FounderCommand";


export interface FounderCommandRoute {

    type: string;

    command: FounderCommand;
}


export class FounderCommandRouter {


    static route(
        command: FounderCommand
    ): FounderCommandRoute {


        return {

            type: command.type,

            command
        };
    }
}

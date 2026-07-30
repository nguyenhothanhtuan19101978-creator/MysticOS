import type { FounderCommand }
from "../authority/FounderCommand";


export interface FounderCommandBridgeResult {

    accepted: boolean;

    command: FounderCommand;

    reason: string;
}


export class FounderCommandBridge {


    static forward(
        command: FounderCommand
    ): FounderCommandBridgeResult {


        if (!command.id) {

            return {

                accepted: false,

                command,

                reason: "Command id missing"
            };
        }


        return {

            accepted: true,

            command,

            reason: "Founder command forwarded"
        };
    }
}

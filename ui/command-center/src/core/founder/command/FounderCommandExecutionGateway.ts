import type {
    FounderCommand
} from "./FounderCommandContract";


import {
    FounderCommandAuthorizationEngine
} from "./FounderCommandAuthorizationEngine";


export interface FounderExecutionResult {

    executed: boolean;

    commandId: string;

    action: string;

    message: string;
}


export class FounderCommandExecutionGateway {


    private readonly authorizationEngine =
        new FounderCommandAuthorizationEngine();


    execute(
        command: FounderCommand
    ): FounderExecutionResult {


        const authorization =
            this.authorizationEngine.authorize(
                command
            );


        if (!authorization.accepted) {

            return {

                executed: false,

                commandId:
                    command.id,

                action:
                    command.type,

                message:
                    authorization.message
            };
        }


        return {

            executed: true,

            commandId:
                command.id,

            action:
                command.type,

            message:
                "Founder command execution accepted"
        };
    }
}
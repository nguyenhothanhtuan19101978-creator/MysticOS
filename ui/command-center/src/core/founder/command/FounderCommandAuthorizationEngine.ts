import type {
    FounderCommand,
    FounderCommandResult
} from "./FounderCommandContract";


export class FounderCommandAuthorizationEngine {


    private readonly authority =
        "FOUNDER";


    authorize(
        command: FounderCommand
    ): FounderCommandResult {


        if (
            command.authority !==
            this.authority
        ) {

            return {

                accepted: false,

                commandId:
                    command.id,

                message:
                    "Founder authority validation failed"
            };
        }


        return {

            accepted: true,

            commandId:
                command.id,

            message:
                "Founder command authorized"
        };
    }
}
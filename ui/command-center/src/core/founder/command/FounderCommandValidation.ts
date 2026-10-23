import type { FounderCommandGenesis }
from "./FounderIntentCommandGenesis";


export interface CommandValidationResult {

    valid: boolean;

    reason: string;
}



export class FounderCommandValidation {



    static validate(
        command: FounderCommandGenesis
    ): CommandValidationResult {


        if (!command.commandId) {

            return {

                valid: false,

                reason:
                    "Command id missing"
            };
        }


        if (!command.issuedBy) {

            return {

                valid: false,

                reason:
                    "Founder identity missing"
            };
        }


        if (!command.intent) {

            return {

                valid: false,

                reason:
                    "Intent missing"
            };
        }


        return {

            valid: true,

            reason:
                "Command structure validated"
        };
    }
}

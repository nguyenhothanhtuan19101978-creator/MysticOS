import {
    FounderCommandAuthorizationEngine
} from "../command/FounderCommandAuthorizationEngine";

import {
    FounderCommandExecutionGateway
} from "../command/FounderCommandExecutionGateway";

import {
    FounderCommandAuditEvidenceLayer
} from "../command/FounderCommandAuditEvidenceLayer";


export interface FounderCommandIntegrationResult {

    success: boolean;

    checks: string[];

}


export class FounderCommandFullIntegrationTest {


    run():
        FounderCommandIntegrationResult {


        const checks: string[] = [];


        const authorization =
            new FounderCommandAuthorizationEngine();


        const execution =
            new FounderCommandExecutionGateway();


        const audit =
            new FounderCommandAuditEvidenceLayer();



        const command = {

            id:
                crypto.randomUUID(),

            type:
                "PROTECT" as const,

            intent:
                "Protect MysticOS core",

            authority:
                "FOUNDER" as const,

            timestamp:
                Date.now()
        };



        const authorized =
            authorization.authorize(
                command
            );


        if (authorized.accepted) {

            checks.push(
                "Founder command authorization passed"
            );
        }



        const executed =
            execution.execute(
                command
            );


        if (executed.executed) {

            checks.push(
                "Founder command execution passed"
            );
        }



        audit.record({

            id:
                crypto.randomUUID(),

            commandId:
                command.id,

            event:
                "EXECUTED",

            authority:
                "FOUNDER",

            message:
                "Founder command completed",

            timestamp:
                Date.now()
        });



        if (
            audit.getHistory().length > 0
        ) {

            checks.push(
                "Founder command evidence recorded"
            );
        }



        return {

            success:
                checks.length === 3,

            checks

        };
    }
}
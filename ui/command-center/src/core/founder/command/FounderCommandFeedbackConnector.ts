import type { FounderExecutionReceipt }
from "./FounderCommandExecutionReceipt";


export interface CommandFeedbackEvent {

    commandId: string;

    executor: string;

    status: string;

    timestamp: number;
}



export class FounderCommandFeedbackConnector {



    static create(
        receipt: FounderExecutionReceipt
    ): CommandFeedbackEvent {


        return {

            commandId:
                receipt.commandId,

            executor:
                receipt.executor,

            status:
                receipt.status,

            timestamp:
                Date.now()
        };
    }
}

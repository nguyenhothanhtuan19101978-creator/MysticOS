import type { ExecutorRequest }
from "./FounderCommandExecutorBridge";


export type ExecutionReceiptStatus =

    | "DISPATCHED"

    | "COMPLETED"

    | "FAILED";



export interface FounderExecutionReceipt {

    commandId: string;

    executor: string;

    status: ExecutionReceiptStatus;

    timestamp: number;
}



export class FounderCommandExecutionReceipt {



    static create(
        request: ExecutorRequest
    ): FounderExecutionReceipt {


        return {

            commandId:
                request.commandId,

            executor:
                request.executor,

            status:
                "DISPATCHED",

            timestamp:
                Date.now()
        };
    }
}

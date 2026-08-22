import type {
    FounderExecutorCompletionResult
} from "../executor/FounderExecutorRuntimeCompletionGateway";


import type {
    CommandFeedbackEvent
} from "./FounderCommandFeedbackConnector";



export class FounderCommandCompletionFeedbackBridge {


    static create(
        completion: FounderExecutorCompletionResult
    ): CommandFeedbackEvent {


        return {

            commandId:
                completion.commandId,


            executor:
                "FOUNDER_EXECUTOR",


            status:
                completion.completed
                    ? "COMPLETED"
                    : "FAILED",


            timestamp:
                completion.timestamp

        };

    }

}
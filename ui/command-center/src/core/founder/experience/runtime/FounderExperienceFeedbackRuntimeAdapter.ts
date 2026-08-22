import type {
    CommandFeedbackEvent
} from "../../command/FounderCommandFeedbackConnector";


export interface FounderCommandFeedbackState {

    commandId: string;

    status: string;

    available: boolean;

    timestamp: number;

}



export class FounderExperienceFeedbackRuntimeAdapter {


    adapt(
        feedback: CommandFeedbackEvent
    ): FounderCommandFeedbackState {


        return {

            commandId:
                feedback.commandId,


            status:
                feedback.status,


            available:
                true,


            timestamp:
                feedback.timestamp

        };

    }

}
import type { CommandFeedbackEvent }
from "../command/FounderCommandFeedbackConnector";


export interface LearningSignal {

    sourceCommand:
        string;

    outcome:
        string;

    timestamp:
        number;
}



export class FounderCommandIntelligenceLearningFeedbackEngine {



    process(
        feedback: CommandFeedbackEvent
    ): LearningSignal {


        return {

            sourceCommand:
                feedback.commandId,

            outcome:
                feedback.status,

            timestamp:
                Date.now()
        };
    }
}

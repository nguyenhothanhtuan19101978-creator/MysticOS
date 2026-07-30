import {
    FounderCommandIntelligenceStateManager
}
from "./FounderCommandIntelligenceStateManager";

import {
    FounderCommandIntelligenceEventStream
}
from "./FounderCommandIntelligenceEventStream";



export class FounderCommandIntelligenceCycleEngine {



    private stateManager:
        FounderCommandIntelligenceStateManager;


    private eventStream:
        FounderCommandIntelligenceEventStream;



    constructor() {


        this.stateManager =
            new FounderCommandIntelligenceStateManager();


        this.eventStream =
            new FounderCommandIntelligenceEventStream();
    }



    move(
        stage:
            "OBSERVE"
            |
            "UNDERSTAND"
            |
            "DECIDE"
            |
            "COMMAND"
            |
            "EXECUTE"
            |
            "FEEDBACK"
    ): void {


        this.stateManager.transition(
            stage
        );


        this.eventStream.publish({

            id:
                crypto.randomUUID(),

            type:
                "AWARENESS_EVENT",

            payload:
                {
                    stage
                },

            timestamp:
                Date.now()
        });
    }



    status() {

        return this.stateManager.current();
    }
}

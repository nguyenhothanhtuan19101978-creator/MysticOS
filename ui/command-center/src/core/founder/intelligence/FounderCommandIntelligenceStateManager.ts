export type IntelligenceCycleStage =

    | "OBSERVE"

    | "UNDERSTAND"

    | "DECIDE"

    | "COMMAND"

    | "EXECUTE"

    | "FEEDBACK";



export interface IntelligenceCycleState {

    stage:
        IntelligenceCycleStage;

    updatedAt:
        number;
}



export class FounderCommandIntelligenceStateManager {



    private state:
        IntelligenceCycleState = {


        stage:
            "OBSERVE",


        updatedAt:
            Date.now()
    };



    transition(
        stage: IntelligenceCycleStage
    ): void {


        this.state = {

            stage,

            updatedAt:
                Date.now()
        };
    }



    current():
        IntelligenceCycleState {


        return this.state;
    }
}

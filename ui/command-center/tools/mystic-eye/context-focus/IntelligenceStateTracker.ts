export interface IntelligenceState {

    stage: string;

    status: string;

    timestamp: number;

}


export class IntelligenceStateTracker {


    private states: IntelligenceState[] = [];


    update(stage: string, status: string) {

        const state = {

            stage,

            status,

            timestamp: Date.now()

        };


        this.states.push(state);

        return state;

    }


    history() {

        return this.states;

    }


}

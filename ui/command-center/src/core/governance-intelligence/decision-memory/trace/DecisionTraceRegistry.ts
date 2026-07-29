import type {
    DecisionTrace
} from "./DecisionTrace";



export class DecisionTraceRegistry {



    private traces:
        DecisionTrace[];



    constructor(){

        this.traces = [];

    }



    register(
        trace: DecisionTrace
    ): void {


        this.traces.push(
            trace
        );

    }



    getAll():
        DecisionTrace[] {


        return [
            ...this.traces
        ];

    }



    findByDecision(
        decisionId:string
    ):
        DecisionTrace[] {


        return this.traces.filter(
            trace =>
                trace.decisionId === decisionId
        );

    }



    clear(): void {


        this.traces = [];

    }


}



export const decisionTraceRegistry =
    new DecisionTraceRegistry();


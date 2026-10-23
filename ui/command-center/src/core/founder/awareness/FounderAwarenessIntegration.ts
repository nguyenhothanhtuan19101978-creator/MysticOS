import type { FounderInsight }
from "./FounderInsight";


export interface FounderAwarenessState {

    latestInsight?: FounderInsight;

    updatedAt: number;
}


export class FounderAwarenessIntegration {


    private state:
        FounderAwarenessState = {

            updatedAt: 0
        };


    update(
        insight: FounderInsight
    ): void {


        this.state = {

            latestInsight: insight,

            updatedAt:
                Date.now()
        };
    }


    getState():
        FounderAwarenessState {

        return this.state;
    }
}

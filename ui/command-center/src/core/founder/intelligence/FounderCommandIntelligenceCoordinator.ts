import type { FounderInsight }
from "./FounderInsightBoundary";

import {
    FounderInsightRegistry
}
from "./FounderInsightRegistry";



export interface IntelligenceCycleState {

    insights: number;

    timestamp: number;
}



export class FounderCommandIntelligenceCoordinator {



    private registry:
        FounderInsightRegistry;



    constructor() {

        this.registry =
            new FounderInsightRegistry();
    }



    observe(
        insight: FounderInsight
    ): void {


        this.registry.register(
            insight
        );
    }



    state():
        IntelligenceCycleState {


        return {

            insights:
                this.registry.count(),

            timestamp:
                Date.now()
        };
    }
}

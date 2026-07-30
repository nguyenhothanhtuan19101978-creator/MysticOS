import type { FounderInsight }
from "./FounderInsightBoundary";

import {
    FounderInsightBoundary
}
from "./FounderInsightBoundary";

import {
    FounderInsightRegistry
}
from "./FounderInsightRegistry";



export class FounderIntelligenceIntegrationCore {


    private registry:
        FounderInsightRegistry;



    constructor() {

        this.registry =
            new FounderInsightRegistry();
    }



    process(
        insight: FounderInsight
    ): boolean {


        const validation =
            FounderInsightBoundary.validate(
                insight
            );


        if (!validation.accepted) {

            return false;
        }


        this.registry.register(
            insight
        );


        return true;
    }



    getInsights():
        FounderInsight[] {


        return this.registry.list();
    }
}

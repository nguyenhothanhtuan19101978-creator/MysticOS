import type { FounderInsight }
from "./FounderInsightBoundary";


export class FounderInsightRegistry {



    private insights:
        FounderInsight[] = [];



    register(
        insight: FounderInsight
    ): void {


        this.insights.push(
            insight
        );
    }



    list():
        FounderInsight[] {


        return this.insights;
    }



    count():
        number {


        return this.insights.length;
    }
}

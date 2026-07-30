import type { FounderInsight }
from "./FounderInsightBoundary";


export interface CommandReadinessResult {

    ready: boolean;

    reason: string;
}



export class FounderIntelligenceCommandReadinessGate {



    static check(
        insight: FounderInsight
    ): CommandReadinessResult {


        if (!insight.id) {

            return {

                ready: false,

                reason:
                    "Insight reference missing"
            };
        }


        if (!insight.content) {

            return {

                ready: false,

                reason:
                    "Insight content missing"
            };
        }


        return {

            ready: true,

            reason:
                "Insight ready for Founder review"
        };
    }
}

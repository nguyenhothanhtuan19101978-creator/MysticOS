import {
    FounderIntelligenceSignal,
} from "./FounderIntelligenceSignal";

import {
    FounderIntelligenceReport,
} from "./FounderIntelligenceReport";


export class FounderIntelligenceAggregator {


    aggregate(
        signals: FounderIntelligenceSignal[]
    ): FounderIntelligenceReport {


        return {

            signals,

            signalCount:
                signals.length,

            generatedAt:
                new Date().toISOString()

        };

    }

}
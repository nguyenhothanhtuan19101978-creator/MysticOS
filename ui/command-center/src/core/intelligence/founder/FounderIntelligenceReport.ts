import type { FounderIntelligenceSignal } from "./FounderIntelligenceSignal";


export interface FounderIntelligenceReport {

    signals:
        FounderIntelligenceSignal[];

    signalCount:
        number;

    generatedAt:
        string;

}
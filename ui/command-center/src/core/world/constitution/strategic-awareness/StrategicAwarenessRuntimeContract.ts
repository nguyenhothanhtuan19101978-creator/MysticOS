export interface StrategicAwarenessSignal {
    signalId: string;
    category: string;
    description: string;
    confidence: number;
}


export interface StrategicAwarenessReport {

    awarenessId: string;

    signals:
        StrategicAwarenessSignal[];

    riskAssessment:
        string;

    opportunityAssessment:
        string;

    confidence:
        number;

    evidence:
        string[];
}


export interface StrategicAwarenessRuntimeContract {

    analyze(
        input: unknown
    ): StrategicAwarenessReport;

}

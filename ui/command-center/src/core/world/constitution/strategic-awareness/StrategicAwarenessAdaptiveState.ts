export interface StrategicAwarenessAdaptiveState {

    awarenessId: string;

    learningSignals:
        string[];

    confidenceAdjustment:
        number;

    evolutionScore:
        number;

    governanceRequired:
        boolean;

}

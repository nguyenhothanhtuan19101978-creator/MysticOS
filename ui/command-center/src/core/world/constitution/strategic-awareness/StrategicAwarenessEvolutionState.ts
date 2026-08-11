export interface StrategicAwarenessEvolutionState {

    awarenessId: string;

    governanceDecision:
        "ALLOW" | "REVIEW" | "DENY";

    evidence:
        string[];

    confidenceDelta:
        number;

    evolutionTimestamp:
        string;

}

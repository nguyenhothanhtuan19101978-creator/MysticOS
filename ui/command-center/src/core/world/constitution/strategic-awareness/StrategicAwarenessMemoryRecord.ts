export interface StrategicAwarenessMemoryRecord {

    memoryId: string;

    awarenessId: string;

    governanceDecision:
        "ALLOW" | "REVIEW" | "DENY";

    evidence:
        string[];

    confidence:
        number;

    createdAt:
        string;

}

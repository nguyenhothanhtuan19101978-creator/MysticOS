export type FounderInsightLevel =
    | "INFO"
    | "WARNING"
    | "CRITICAL";


export interface FounderInsight {

    id: string;

    level: FounderInsightLevel;

    source: string;

    summary: string;

    timestamp: number;
}

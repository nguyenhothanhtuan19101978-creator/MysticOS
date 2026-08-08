export type FounderEvolutionDomain =
    | "ARCHITECTURE"
    | "CAPABILITY"
    | "INTELLIGENCE"
    | "GOVERNANCE"
    | "CONTINUITY";


export interface FounderEvolutionIntent {

    id: string;

    domain: FounderEvolutionDomain;

    vision: string;

    objective: string;

    priority:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    authority:
        "FOUNDER";

    timestamp: number;
}
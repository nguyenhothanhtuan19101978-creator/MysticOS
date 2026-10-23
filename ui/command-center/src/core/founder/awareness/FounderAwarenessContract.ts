export type FounderAwarenessDomain =
    | "SYSTEM_STATE"
    | "CONSTITUTION_STATE"
    | "RUNTIME_STATE"
    | "EVOLUTION_STATE"
    | "RISK_STATE";


export interface FounderObservation {

    id: string;

    domain: FounderAwarenessDomain;

    summary: string;

    severity:
        | "NORMAL"
        | "WARNING"
        | "CRITICAL";

    timestamp: number;
}


export interface FounderAwarenessContext {

    observations: FounderObservation[];

    generatedAt: number;

    authority: "FOUNDER";
}
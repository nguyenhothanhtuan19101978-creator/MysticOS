export type FounderContinuityDomain =
    | "VISION"
    | "PRINCIPLE"
    | "ARCHITECTURE"
    | "GOVERNANCE"
    | "LEGACY";


export interface FounderContinuityIntent {

    id: string;

    domain:
        FounderContinuityDomain;

    statement: string;

    purpose: string;

    authority:
        "FOUNDER";

    timestamp: number;
}
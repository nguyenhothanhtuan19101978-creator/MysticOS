export type FounderObservationType =
    | "SYSTEM"
    | "RUNTIME"
    | "SECURITY"
    | "INTELLIGENCE";


export interface FounderObservationEvent {

    id: string;

    type: FounderObservationType;

    source: string;

    message: string;

    timestamp: number;
}

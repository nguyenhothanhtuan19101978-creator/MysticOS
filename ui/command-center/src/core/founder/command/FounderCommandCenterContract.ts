export type FounderSystemState =
    | "STABLE"
    | "EVOLVING"
    | "PROTECTED"
    | "EMERGENCY";


export interface FounderCommandCenterState {

    state:
        FounderSystemState;

    sovereigntyActive: boolean;

    continuityProtected: boolean;

    evolutionTracking: boolean;

    emergencyCapability: boolean;

    authority:
        "FOUNDER";

    timestamp: number;
}
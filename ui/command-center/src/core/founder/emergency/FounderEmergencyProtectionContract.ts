export type FounderEmergencyLevel =
    | "WARNING"
    | "CRITICAL"
    | "SYSTEM_PRESERVATION";


export type FounderEmergencyAction =
    | "OBSERVE"
    | "PROTECT"
    | "FREEZE_CHANGE"
    | "RESTORE_CONTINUITY";


export interface FounderEmergencyProtectionRequest {

    id: string;

    level:
        FounderEmergencyLevel;

    reason: string;

    requestedAction:
        FounderEmergencyAction;

    authority:
        "FOUNDER";

    timestamp: number;
}
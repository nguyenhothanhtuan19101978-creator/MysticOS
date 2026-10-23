export type FounderEmergencyKeyMode =
    | "ARMED"
    | "ACTIVATED"
    | "LOCKED";


export type FounderEmergencyCommand =
    | "PROTECT_SYSTEM"
    | "PRESERVE_CONTINUITY"
    | "ENTER_SAFE_MODE";


export interface FounderEmergencyKeyRequest {

    keyId: string;

    command:
        FounderEmergencyCommand;

    mode:
        FounderEmergencyKeyMode;

    authority:
        "FOUNDER";

    reason: string;

    timestamp: number;
}


export interface FounderEmergencyKeyResult {

    accepted: boolean;

    command:
        FounderEmergencyCommand;

    authority:
        "FOUNDER";

    timestamp: number;
}
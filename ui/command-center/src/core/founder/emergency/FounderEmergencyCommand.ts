export type EmergencyAction =
    | "SYSTEM_FREEZE"
    | "RUNTIME_RECOVERY"
    | "SAFE_MODE"
    | "RESTORE_STATE";

export interface FounderEmergencyCommand {

    id: string;

    action: EmergencyAction;

    issuedBy: string;

    reason: string;

    timestamp: number;
}

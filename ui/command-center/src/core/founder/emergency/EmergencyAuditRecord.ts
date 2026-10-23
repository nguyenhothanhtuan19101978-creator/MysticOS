export type EmergencyAuditResult =
    | "EXECUTED"
    | "REJECTED";

export interface EmergencyAuditRecord {

    commandId: string;

    action: string;

    result: EmergencyAuditResult;

    reason: string;

    timestamp: number;
}

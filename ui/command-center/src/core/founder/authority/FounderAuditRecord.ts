export type FounderAuditResult =
    | "APPROVED"
    | "REJECTED";

export interface FounderAuditRecord {

    commandId: string;

    founderId: string;

    action: string;

    result: FounderAuditResult;

    timestamp: number;
}

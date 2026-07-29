export type FounderCommandType =
    | "QUERY"
    | "REQUEST"
    | "EXECUTE"
    | "EMERGENCY";

export interface FounderCommand {

    id: string;

    type: FounderCommandType;

    intent: string;

    issuedBy: string;

    authorityLevel:
        | "CONSTITUTIONAL"
        | "STRATEGIC"
        | "EXECUTION";

    timestamp: number;
}

export type FounderCommandType =
    | "CREATE"
    | "EVOLVE"
    | "PROTECT"
    | "SUSPEND"
    | "RESTORE"
    | "RETIRE";


export interface FounderCommand {

    id: string;

    type: FounderCommandType;

    intent: string;

    authority: "FOUNDER";

    timestamp: number;

    evidence?: string;
}


export interface FounderCommandResult {

    accepted: boolean;

    commandId: string;

    message: string;
}
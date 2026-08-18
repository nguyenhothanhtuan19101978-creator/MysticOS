export type ArchitectureRepairActionType =

    | "INSPECT"
    | "RESTORE"
    | "RECONNECT"
    | "REFACTOR"
    | "REBUILD";



export interface ArchitectureRepairAction {


    type:
        ArchitectureRepairActionType;


    target:
        string;


    reason:
        string;


    priority:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";
}
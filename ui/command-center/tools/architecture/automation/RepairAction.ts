/**
 * MysticOS Architecture Automation
 *
 * Repair Action Model
 *
 * MXA-AUTO-001.A.3.3.A.1
 */

export type RepairActionType =
    | "ADD_IMPORT"
    | "UPDATE_METRIC"
    | "INSERT_PIPELINE";


export interface RepairAction {

    id:string;

    targetFile:string;

    action:
        RepairActionType;


    description:string;

}

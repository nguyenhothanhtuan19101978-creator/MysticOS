/**
 * MCK-BRIDGE-002.2.2
 * State Synchronization Result
 */


export type StateSyncStatus =
    | "SUCCESS"
    | "FAILED"
    | "PARTIAL";


export interface StateSyncResult {


    syncId:
        string;


    status:
        StateSyncStatus;


    synchronizedWorlds:
        string[];


    message:
        string;


    timestamp:
        string;

}
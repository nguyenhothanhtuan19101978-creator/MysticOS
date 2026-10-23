/**
 * MCK-BRIDGE-002.2.3
 * State Synchronization Evidence Contract
 */


export interface StateSyncEvidenceContract {


    evidenceId:
        string;


    syncId:
        string;


    sourceWorld:
        string;


    targetWorlds:
        string[];


    status:
        "SUCCESS"
        | "FAILED"
        | "PARTIAL";


    timestamp:
        string;


    message:
        string;

}
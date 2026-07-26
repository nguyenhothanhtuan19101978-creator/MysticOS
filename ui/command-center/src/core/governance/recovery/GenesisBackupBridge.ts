/**
 * MysticOS Genesis Backup Bridge
 *
 * MCK-003.GOV.SEC.4.1 Integration
 *
 * Connect:
 * GenesisVault
 * BackupManager
 */


import {
    BackupManager
}
from "./BackupManager";







export interface GenesisSnapshotPayload {


    version:string;


    constitution:unknown;


    founderAuthority:boolean;


    kernelState:unknown;


}







export class GenesisBackupBridge {



    private backupManager:
        BackupManager;







    constructor(

        backupManager:BackupManager

    ){


        this.backupManager =
            backupManager;


    }







    /**
     * Create immutable Genesis Backup
     */
    createGenesisBackup(

        payload:GenesisSnapshotPayload

    ){



        return this.backupManager.createBackup(


            "GENESIS",


            payload.version,


            {


                systemVersion:
                    payload.version,


                kernelState:
                    payload.kernelState,


                memoryState:
                    {},


                configuration:
                {


                    constitution:
                        payload.constitution,


                    founderAuthority:
                        payload.founderAuthority


                }


            },


            "Genesis Recovery Snapshot"


        );


    }


}
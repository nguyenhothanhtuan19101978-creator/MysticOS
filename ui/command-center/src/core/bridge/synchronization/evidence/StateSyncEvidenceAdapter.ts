/**
 * MCK-BRIDGE-002.2.3
 * State Sync Evidence Adapter
 */

import type {
    StateSyncResult
} from "../StateSyncResult";


import type {
    StateSyncEvidenceContract
} from "./StateSyncEvidenceContract";


export class StateSyncEvidenceAdapter {


    create(
        result: StateSyncResult,
        sourceWorld: string
    ): StateSyncEvidenceContract {


        return {

            evidenceId:
                crypto.randomUUID(),


            syncId:
                result.syncId,


            sourceWorld,


            targetWorlds:
                result.synchronizedWorlds,


            status:
                result.status,


            timestamp:
                result.timestamp,


            message:
                result.message

        };

    }

}
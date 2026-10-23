import type {
    StrategicAwarenessMemoryRecord
}
from "./StrategicAwarenessMemoryRecord";


import type {
    StrategicAwarenessMemoryContract
}
from "./StrategicAwarenessMemoryContract";


export class StrategicAwarenessMemoryAdapter
implements StrategicAwarenessMemoryContract {


    store(
        record:
            StrategicAwarenessMemoryRecord
    ):
        StrategicAwarenessMemoryRecord {


        return {

            memoryId:
                record.memoryId,


            awarenessId:
                record.awarenessId,


            governanceDecision:
                record.governanceDecision,


            evidence:
                record.evidence,


            confidence:
                record.confidence,


            createdAt:
                record.createdAt

        };

    }

}

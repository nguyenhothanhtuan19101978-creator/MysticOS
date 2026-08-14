import type { OperationalScheduleSnapshot } from "./OperationalScheduleSnapshot";
import type { OperationalMemoryRecord } from "../../../reality/operational/memory/model/OperationalMemoryRecord";


export class OperationalScheduleMemoryBridge {


    static toMemoryRecord(
        snapshot: OperationalScheduleSnapshot
    ): OperationalMemoryRecord {


        return {

            id:
            snapshot.id,

            routeId:
            snapshot.routeId,

            driverId:
            snapshot.driverId,

            vehicleId:
            snapshot.vehicleId,

            eventType:
            `SCHEDULE_${snapshot.status}`,

            reason:
            "Daily schedule snapshot captured",

            timestamp:
            snapshot.capturedAt

        };

    }


}
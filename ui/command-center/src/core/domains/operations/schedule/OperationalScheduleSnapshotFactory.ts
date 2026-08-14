import type { OperationSchedule } from "../entities/OperationSchedule";
import type { OperationalScheduleSnapshot } from "./OperationalScheduleSnapshot";


export class OperationalScheduleSnapshotFactory {


    static create(
        schedule: OperationSchedule
    ): OperationalScheduleSnapshot {


        return {

            id:
            `schedule-snapshot-${schedule.id}-${Date.now()}`,

            scheduleId:
            schedule.id,

            routeId:
            schedule.routeId,

            driverId:
            schedule.driverId,

            vehicleId:
            schedule.vehicleId,

            plannedStartTime:
            schedule.startTime,

            plannedEndTime:
            schedule.endTime,

            status:
            schedule.status,

            capturedAt:
            new Date().toISOString()

        };

    }


}
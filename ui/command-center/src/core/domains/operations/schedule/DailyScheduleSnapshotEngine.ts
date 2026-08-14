import type { OperationSchedule } from "../entities/OperationSchedule";
import type { OperationalScheduleSnapshot } from "./OperationalScheduleSnapshot";
import { OperationalScheduleSnapshotFactory } from "./OperationalScheduleSnapshotFactory";


export class DailyScheduleSnapshotEngine {


    captureDailySnapshot(
        schedules: OperationSchedule[]
    ): OperationalScheduleSnapshot[] {


        return schedules.map(

            schedule =>
            OperationalScheduleSnapshotFactory.create(
                schedule
            )

        );

    }


}
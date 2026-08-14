import { DailyScheduleSnapshotEngine } from "../DailyScheduleSnapshotEngine";


export function DailyScheduleSnapshotEngineTest() {


    const engine =
    new DailyScheduleSnapshotEngine();


    const snapshots =
    engine.captureDailySnapshot([

        {
            id: "schedule-001",

            driverId: "driver-001",

            vehicleId: "vehicle-001",

            routeId: "route-001",

            startTime: 28800000,

            endTime: 36000000,

            status: "PLANNED"

        },

        {
            id: "schedule-002",

            driverId: "driver-002",

            vehicleId: "vehicle-002",

            routeId: "route-002",

            startTime: 39600000,

            endTime: 46800000,

            status: "RUNNING"

        }

    ]);


    if (snapshots.length !== 2) {

        throw new Error(
            "DailyScheduleSnapshotEngine count failed"
        );

    }


    if (
        snapshots[0].routeId !== "route-001"
        ||
        snapshots[1].driverId !== "driver-002"
    ) {

        throw new Error(
            "DailyScheduleSnapshotEngine mapping failed"
        );

    }


    if (
        !snapshots[0].capturedAt
        ||
        !snapshots[1].capturedAt
    ) {

        throw new Error(
            "DailyScheduleSnapshotEngine timestamp failed"
        );

    }


    return {

        success: true,

        snapshotsCreated:
        snapshots.length,

        message:
        "Daily Schedule Snapshot Engine PASS"

    };

}
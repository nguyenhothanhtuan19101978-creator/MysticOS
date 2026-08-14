import { OperationalScheduleMemoryBridge } from "../OperationalScheduleMemoryBridge";


export function OperationalScheduleMemoryBridgeTest() {


    const snapshot = {

        id: "schedule-snapshot-001",

        scheduleId: "schedule-001",

        routeId: "route-001",

        driverId: "driver-001",

        vehicleId: "vehicle-001",

        plannedStartTime: 28800000,

        plannedEndTime: 36000000,

        status: "COMPLETED" as const,

        capturedAt: "2026-08-14T08:00:00.000Z"

    };


    const record =
    OperationalScheduleMemoryBridge.toMemoryRecord(
        snapshot
    );


    if (
        record.id !== snapshot.id
    ) {

        throw new Error(
            "Memory bridge id mapping failed"
        );

    }


    if (
        record.routeId !== snapshot.routeId
        ||
        record.driverId !== snapshot.driverId
        ||
        record.vehicleId !== snapshot.vehicleId
    ) {

        throw new Error(
            "Memory bridge entity mapping failed"
        );

    }


    if (
        record.eventType !== "SCHEDULE_COMPLETED"
    ) {

        throw new Error(
            "Memory bridge event type failed"
        );

    }


    if (
        record.timestamp !== snapshot.capturedAt
    ) {

        throw new Error(
            "Memory bridge timestamp failed"
        );

    }


    return {

        success: true,

        message:
        "Operational Schedule Memory Bridge PASS"

    };

}
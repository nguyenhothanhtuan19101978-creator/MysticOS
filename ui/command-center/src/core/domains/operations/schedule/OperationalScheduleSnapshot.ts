export interface OperationalScheduleSnapshot {

    id: string;

    scheduleId: string;

    routeId: string;

    driverId: string;

    vehicleId: string;

    plannedStartTime: number;

    plannedEndTime: number;

    status:
    | "PLANNED"
    | "RUNNING"
    | "COMPLETED";

    capturedAt: string;

}
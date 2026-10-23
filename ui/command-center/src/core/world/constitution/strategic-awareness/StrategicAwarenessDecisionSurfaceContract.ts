import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";


export interface StrategicAwarenessDecisionSurfaceContract {

    project(
        report: StrategicAwarenessReport
    ): StrategicAwarenessDecisionSurfaceState;

}


export interface StrategicAwarenessDecisionSurfaceState {

    surfaceId: string;

    awareness:
        StrategicAwarenessReport;

    recommendations:
        string[];

    governanceRequired:
        boolean;

}

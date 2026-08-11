import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";


import type {
    StrategicAwarenessDecisionSurfaceContract,
    StrategicAwarenessDecisionSurfaceState
}
from "./StrategicAwarenessDecisionSurfaceContract";


export class StrategicAwarenessDecisionSurfaceAdapter
implements StrategicAwarenessDecisionSurfaceContract {


    project(
        report: StrategicAwarenessReport
    ): StrategicAwarenessDecisionSurfaceState {


        return {

            surfaceId:
                "strategic-awareness-decision-surface",

            awareness:
                report,

            recommendations:
                [],

            governanceRequired:
                true

        };

    }

}

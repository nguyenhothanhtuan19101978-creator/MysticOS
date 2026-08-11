import type {
    StrategicAwarenessReport
}
from "./StrategicAwarenessRuntimeContract";


export interface StrategicAwarenessRuntimeActivationContract {

    activate(
        runtimeContext: unknown
    ): StrategicAwarenessReport;

}

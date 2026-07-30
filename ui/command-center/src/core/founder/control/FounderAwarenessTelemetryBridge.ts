import type { AwarenessHealthStatus }
from "./FounderAwarenessHealthMonitor";


export interface AwarenessTelemetryEvent {

    name: string;

    payload: AwarenessHealthStatus;

    timestamp: number;
}



export class FounderAwarenessTelemetryBridge {



    publish(
        status: AwarenessHealthStatus
    ): AwarenessTelemetryEvent {


        return {

            name:
                "FOUNDER_AWARENESS_HEALTH",

            payload:
                status,

            timestamp:
                Date.now()
        };
    }
}

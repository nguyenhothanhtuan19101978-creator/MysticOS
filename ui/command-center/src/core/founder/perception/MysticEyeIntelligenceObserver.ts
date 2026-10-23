import type { MysticEyeSignal }
from "./MysticEyeObservationGateway";


export interface IntelligenceSnapshot {

    intelligenceId: string;

    status:
        | "IDLE"
        | "PROCESSING"
        | "LEARNING"
        | "DEGRADED";

    message: string;

    timestamp: number;
}


export class MysticEyeIntelligenceObserver {


    observe(
        snapshot: IntelligenceSnapshot
    ): MysticEyeSignal {


        return {

            source:
                snapshot.intelligenceId,

            type:
                "INTELLIGENCE",

            message:
                `${snapshot.status}: ${snapshot.message}`
        };
    }
}

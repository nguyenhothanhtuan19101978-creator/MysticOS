import type { MysticEyeSignal }
from "./MysticEyeObservationGateway";


export interface SecuritySnapshot {

    securityId: string;

    level:
        | "NORMAL"
        | "WARNING"
        | "CRITICAL";

    message: string;

    timestamp: number;
}


export class MysticEyeSecurityObserver {


    observe(
        snapshot: SecuritySnapshot
    ): MysticEyeSignal {


        return {

            source:
                snapshot.securityId,

            type:
                "SECURITY",

            message:
                `${snapshot.level}: ${snapshot.message}`
        };
    }
}

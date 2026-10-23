import type { FounderObservationEvent }
from "../awareness/FounderObservationEvent";


export interface MysticEyeSignal {

    source: string;

    type:
        | "SYSTEM"
        | "RUNTIME"
        | "SECURITY"
        | "INTELLIGENCE";

    message: string;
}


export class MysticEyeObservationGateway {


    static capture(
        signal: MysticEyeSignal
    ): FounderObservationEvent {


        return {

            id:
                crypto.randomUUID(),

            type:
                signal.type,

            source:
                signal.source,

            message:
                signal.message,

            timestamp:
                Date.now()
        };
    }
}

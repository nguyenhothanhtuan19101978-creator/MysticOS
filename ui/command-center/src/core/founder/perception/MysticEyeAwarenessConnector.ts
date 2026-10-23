import type { MysticEyeSignal }
from "./MysticEyeObservationGateway";

import { MysticEyeObservationGateway }
from "./MysticEyeObservationGateway";

import { FounderAwarenessService }
from "../awareness/FounderAwarenessService";


export class MysticEyeAwarenessConnector {


    private awareness:
        FounderAwarenessService;


    constructor(
        awareness: FounderAwarenessService
    ) {

        this.awareness =
            awareness;
    }


    connect(
        signal: MysticEyeSignal
    ): void {


        const observation =
            MysticEyeObservationGateway.capture(
                signal
            );


        this.awareness.observe(
            observation
        );
    }
}

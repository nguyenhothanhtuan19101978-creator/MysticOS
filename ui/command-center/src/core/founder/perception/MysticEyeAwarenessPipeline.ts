import type { MysticEyeSignal }
from "./MysticEyeObservationGateway";

import { MysticEyeObservationGateway }
from "./MysticEyeObservationGateway";

import { FounderAwarenessService }
from "../awareness/FounderAwarenessService";


export class MysticEyeAwarenessPipeline {


    private awareness:
        FounderAwarenessService;


    constructor(
        awareness: FounderAwarenessService
    ) {

        this.awareness =
            awareness;
    }



    process(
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

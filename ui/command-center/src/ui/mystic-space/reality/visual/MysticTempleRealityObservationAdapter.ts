import {
    mysticObservationBus
} from "../../../../core/intelligence/reality-foundation/observation/MysticObservationBus";


import type {
    MysticTempleVisualRealityState
} from "./MysticTempleVisualRealityContract";


import {
    MysticTempleRealityEvidenceProjection
} from "./evidence/MysticTempleRealityEvidenceProjection";


import {
    MysticTempleRealityMemoryBridge
} from "./memory/MysticTempleRealityMemoryBridge";



export class MysticTempleRealityObservationAdapter {


    private evidence =
        new MysticTempleRealityEvidenceProjection();



    private memory =
        new MysticTempleRealityMemoryBridge();



    observe(
        state: MysticTempleVisualRealityState
    ){


        const record =
            this.evidence.capture(state);



        this.memory.remember(record);



        return mysticObservationBus.observe({

            observer:
            "MysticTempleVisualReality",


            category:
            "REALITY",


            subject:
            state.realityId,


            evidence:
            record

        });

    }


}
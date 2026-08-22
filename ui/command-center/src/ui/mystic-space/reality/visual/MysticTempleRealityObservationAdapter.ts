import {
    mysticObservationBus
} from "../../../../core/intelligence/reality-foundation/observation/MysticObservationBus";


import type {
    MysticTempleVisualRealityState
} from "./MysticTempleVisualRealityContract";


import {
    MysticTempleRealityEvidenceProjection
} from "./evidence/MysticTempleRealityEvidenceProjection";



export class MysticTempleRealityObservationAdapter {


    private evidence =
        new MysticTempleRealityEvidenceProjection();



    observe(
        state: MysticTempleVisualRealityState
    ){


        const record =
            this.evidence.capture(state);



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
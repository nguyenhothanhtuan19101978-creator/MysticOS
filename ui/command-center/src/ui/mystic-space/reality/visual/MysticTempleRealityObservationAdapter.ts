import {
    mysticObservationBus
} from "../../../../core/intelligence/reality-foundation/observation/MysticObservationBus";

import type {
    MysticTempleVisualRealityState
} from "./MysticTempleVisualRealityContract";


export class MysticTempleRealityObservationAdapter {


    observe(
        state: MysticTempleVisualRealityState
    ){

        return mysticObservationBus.observe({

            observer:
            "MysticTempleVisualReality",

            category:
            "REALITY",

            subject:
            state.realityId,

            evidence:
            state

        });

    }

}
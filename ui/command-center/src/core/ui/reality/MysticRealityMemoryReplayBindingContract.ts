// src/core/ui/reality/MysticRealityMemoryReplayBindingContract.ts


import type {
    MysticRealityObservationContract
} from "./MysticRealityObservationContract";



export interface MysticRealityMemoryReplayBindingContract {


    observation:

        MysticRealityObservationContract;



    recordedAt:

        number;



    source:

        "REALITY_OBSERVATION_BUS";


}
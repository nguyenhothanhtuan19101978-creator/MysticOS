// src/core/ui/reality/MysticRealityEvidenceBuilder.ts


import type {
    MysticRealityObservationContract
} from "./MysticRealityObservationContract";


import type {
    MysticRealityEvidenceContract
} from "./MysticRealityEvidenceContract";



export class MysticRealityEvidenceBuilder {



    build(

        observation:

            MysticRealityObservationContract

    ):

        MysticRealityEvidenceContract {


        return {


            evidenceId:

                `reality-${Date.now()}`,



            realityId:

                observation.realityId,



            status:

                observation.state.canvas === "active"

                    ? "HEALTHY"

                    : "INACTIVE",



            layers:

                observation.state.layers,



            observers:
            {

                eyes: true,

                brain: true

            },



            timestamp:

                observation.timestamp


        };


    }


}
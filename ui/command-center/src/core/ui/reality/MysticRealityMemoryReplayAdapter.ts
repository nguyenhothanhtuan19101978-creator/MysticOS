// src/core/ui/reality/MysticRealityMemoryReplayAdapter.ts


import type {
    MysticRealityMemoryReplayBindingContract
} from "./MysticRealityMemoryReplayBindingContract";



import type {
    MysticRealityObservationContract
} from "./MysticRealityObservationContract";



export class MysticRealityMemoryReplayAdapter {



    private records:

        MysticRealityMemoryReplayBindingContract[] = [];



    capture(

        observation:

            MysticRealityObservationContract

    ){


        const record:

            MysticRealityMemoryReplayBindingContract = {


                observation,


                recordedAt:

                    Date.now(),


                source:

                    "REALITY_OBSERVATION_BUS"


            };



        this.records.push(

            record

        );


    }



    replay(){


        return [

            ...this.records

        ];


    }



    clear(){


        this.records = [];


    }


}
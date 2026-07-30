/**
 * Mystic Eye Awareness Signal Store
 *
 * MXA-EYE-020.A.2
 *
 * Responsibility:
 * Persist awareness signal evidence.
 *
 * No decision authority.
 */

import {
    AwarenessSignalRecord
}
from "./AwarenessSignalRecord";


export class AwarenessSignalStore {


    private history:
        AwarenessSignalRecord[] = [];



    save(
        signal:any
    ):
        AwarenessSignalRecord {


        const record:
            AwarenessSignalRecord =
            {

                source:
                    "MYSTIC_EYE",


                type:
                    "AWARENESS_SIGNAL_RECORD",


                timestamp:
                    new Date().toISOString(),


                signal,


                authority:
                    "PERCEPTION_ONLY"

            };



        this.history.push(
            record
        );


        return record;


    }



    getHistory(){

        return this.history;

    }


}

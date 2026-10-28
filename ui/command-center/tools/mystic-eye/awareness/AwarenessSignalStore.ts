import {
    AwarenessSignalRecord
}
from "./AwarenessSignalRecord";


export class AwarenessSignalStore {


    private history:
        AwarenessSignalRecord[] = [];


    save(
        signal: Record<string, unknown>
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


    getHistory():
        AwarenessSignalRecord[] {

        return this.history;

    }


}
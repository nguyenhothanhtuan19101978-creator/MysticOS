/**
 * Mystic Eye Awareness Signal Persistence Test
 *
 * MXA-EYE-020.A.3
 */

import {
    AwarenessSignalStore
}
from "./awareness/AwarenessSignalStore";



const store =
    new AwarenessSignalStore();



const awarenessSignal =
    {

        evidence:
            {

                observedCount:
                    3,

                statusTrend:
                    "CHANGING"

            },


        temporal:
            {

                observedCount:
                    3,

                temporalTrend:
                    "EVOLVING"

            }

    };



const record =
    store.save(
        awarenessSignal
    );



const history =
    store.getHistory();



console.log(
    "👁️ Mystic Eye Awareness Signal Persistence"
);


console.log(
    JSON.stringify(
        {

            record,

            historyCount:
                history.length


        },

        null,

        2

    )
);

import type {
    SpatialTemporalEvent
}
from "./SpatialTemporalEvent";


import type {
    SpatialHistoryTimeline
}
from "./SpatialHistoryTimeline";


import type {
    SpatialHistoryEvidence
}
from "./SpatialHistoryEvidence";


import type {
    SpatialHistoryEntry
}
from "./SpatialHistoryEntry";



export class SpatialHistoryEngine {


    createTimeline(

        worldId:
            string,

        events:
            SpatialTemporalEvent[]

    ): {

        timeline:
            SpatialHistoryTimeline;


        evidence:
            SpatialHistoryEvidence;

    } {


        const entries:
            SpatialHistoryEntry[] =
            events.map(

                (
                    event,
                    index

                ) =>

                ({

                    historyId:
                        `history-${Date.now()}-${index}`,

                    event,


                    sequence:
                        index + 1

                })

            );



        return {

            timeline:
                {

                    worldId,

                    entries

                },


            evidence:
                {

                    worldId,

                    historyLength:
                        entries.length,


                    timelineStatus:
                        entries.length > 0
                            ? "RECORDED"
                            : "EMPTY",


                    timestamp:
                        Date.now()

                }

        };

    }


}
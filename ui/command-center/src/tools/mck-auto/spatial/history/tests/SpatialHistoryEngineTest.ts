import {
    SpatialHistoryEngine
}
from "../SpatialHistoryEngine";



export function runSpatialHistoryEngineTest():

boolean {


    const engine =
        new SpatialHistoryEngine();



    const result =
        engine.createTimeline(

            "mystic-world",


            [

                {

                    eventId:
                        "event-001",


                    worldId:
                        "mystic-world",


                    snapshotId:
                        "snapshot-001",


                    eventType:
                        "CREATED",


                    timestamp:
                        Date.now()

                }

            ]

        );



    return (

        result.evidence.timelineStatus
        ===
        "RECORDED"

        &&

        result.timeline.entries.length
        ===
        1

    );


}
// src/core/events/RuntimeEventProbe.ts


import {
    runtimeEventStream
}
from "./RuntimeEventStream";




export function RuntimeEventProbe(){



    const events =
        runtimeEventStream.latest(10);




    console.log(

        "👁 Runtime Event Probe",

        {
            count:
                runtimeEventStream.count(),

            latest:
                events

        }

    );



    return events;


}

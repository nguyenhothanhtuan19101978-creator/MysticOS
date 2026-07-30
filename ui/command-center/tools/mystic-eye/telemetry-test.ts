/**
 * Mystic Eye Telemetry Test
 *
 * MXA-EYE-004.A.4
 */


import {
 EyeTelemetryStore
}
from "./telemetry/EyeTelemetryStore";



const store =

new EyeTelemetryStore();



const saved =

store.save({

    runtime:
        "ACTIVE",

    node:
        process.version,

    platform:
        process.platform


});



console.log(
"📊 Mystic Eye Telemetry Stored"
);



console.log(

JSON.stringify(
{

saved,

history:
store.getHistory()

},

null,
2

)

);

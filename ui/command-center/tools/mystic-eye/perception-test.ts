/**
 * Mystic Eye Perception Test
 *
 * MXA-EYE-001.A.1
 */


import {
 SnapshotBuilder
}
from "./core/SnapshotBuilder";


import {
 SnapshotStore
}
from "./core/SnapshotStore";



const snapshot =

new SnapshotBuilder()
.create(

    "COUNCIL_GOVERNANCE",

    {

        council:
            "ONLINE",

        build:
            "SUCCESS"

    }

);



new SnapshotStore()
.save(snapshot);



console.log(
"👁️ Mystic Eye Perception Snapshot"
);



console.log(

JSON.stringify(
snapshot,
null,
2
)

);

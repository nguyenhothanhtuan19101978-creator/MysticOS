/**
 * Mystic Eye Trend Analysis Test
 *
 * MXA-EYE-001.A.7
 */


import {
 PerceptionSnapshotStore
}
from "./storage/PerceptionSnapshotStore";


import {
 PerceptionTrendAnalyzer
}
from "./analyzer/PerceptionTrendAnalyzer";



const store =

new PerceptionSnapshotStore();



const history =

store.load();



const trend =

new PerceptionTrendAnalyzer()
.analyze(history);



console.log(
"📈 Mystic Eye Perception Trend"
);



console.log(

JSON.stringify(
trend,
null,
2
)

);

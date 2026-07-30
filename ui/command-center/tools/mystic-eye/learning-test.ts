/**
 * Mystic Eye Learning Loop Test
 *
 * MXA-EYE-002.A.1
 */


import {
 PerceptionTrendAnalyzer
}
from "./analyzer/PerceptionTrendAnalyzer";


import {
 PerceptionSnapshotStore
}
from "./storage/PerceptionSnapshotStore";


import {
 LearningExtractor
}
from "./learning/LearningExtractor";



const history =

new PerceptionSnapshotStore()
.load();



const trend =

new PerceptionTrendAnalyzer()
.analyze(history);



const learning =

new LearningExtractor()
.extract(trend);



console.log(
"🧠 Mystic Eye Learning Signal"
);



console.log(

JSON.stringify(
learning,
null,
2
)

);

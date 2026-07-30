/**
 * Mystic Eye Health Score Test
 *
 * MXA-EYE-005.A.2
 */


import {
 RuntimeHealthScorer
}
from "./intelligence/RuntimeHealthScorer";



const scorer =

new RuntimeHealthScorer();



const result =

scorer.score({

    runtime:
        "ACTIVE",


    platform:
        "win32"



});



console.log(
"📈 Mystic Eye Runtime Health Score"
);



console.log(

JSON.stringify(
result,
null,
2
)

);

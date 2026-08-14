import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalLearningMemoryEngine
}
from "../engine/OperationalLearningMemoryEngine";



describe(
"MCK-OPERATION-005.2 Operational Learning Memory Engine",
()=>{


it(
"create learning memory from experience",
()=>{


const engine =
new OperationalLearningMemoryEngine();



const result =
engine.learn({


routeId:
"MST-02",


deviationMinutes:
[
2,
3,
1
]


});



expect(result.routeId)
.toBe("MST-02");



expect(result.learnedPattern)
.toBe(
"HIGH_STABILITY"
);



expect(result.evidenceCount)
.toBe(3);



});


});

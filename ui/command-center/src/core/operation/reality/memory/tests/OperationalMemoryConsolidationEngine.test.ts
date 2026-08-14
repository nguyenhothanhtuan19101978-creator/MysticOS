import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalMemoryConsolidationEngine
}
from "../engine/OperationalMemoryConsolidationEngine";



describe(
"MCK-OPERATION-003.4 Operational Reality Memory Consolidation",
()=>{


it(
"create operational memory record",
()=>{


const engine =
new OperationalMemoryConsolidationEngine();



const result =
engine.consolidate(

[

{

routeId:
"MST-02",

routeName:
"Da Lat-Bao Loc",

driver:
"Driver-A",

startTime:
"05:20",

endTime:
"11:30"

}

],

"2026-08-14"

);



expect(result.length)
.toBe(1);



expect(result[0].routeId)
.toBe("MST-02");



expect(result[0].source)
.toBe("TIMELINE_IMPORT");


});


});

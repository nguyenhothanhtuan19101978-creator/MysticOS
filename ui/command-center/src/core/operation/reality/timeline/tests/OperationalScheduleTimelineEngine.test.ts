import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalScheduleTimelineEngine
}
from "../engine/OperationalScheduleTimelineEngine";



describe(
"MCK-OPERATION-003.3 Operational Schedule Timeline Engine",
()=>{


it(
"generate schedule timeline from assignment",
()=>{


const engine =
new OperationalScheduleTimelineEngine();



const result =
engine.generate([

{

mst:
"MST-02",

routeName:
"Da Lat-Bao Loc",

driver:
"Driver-A",

departureTime:
"05:20",

arrivalTime:
"11:30"

}

]);



expect(result.length)
.toBe(1);



expect(result[0].routeId)
.toBe("MST-02");



expect(result[0].startTime)
.toBe("05:20");


});


});

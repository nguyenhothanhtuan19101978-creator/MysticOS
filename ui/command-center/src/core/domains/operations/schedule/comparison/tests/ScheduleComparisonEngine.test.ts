import { ScheduleComparisonEngine }
from "../ScheduleComparisonEngine";


export function ScheduleComparisonEngineTest(){


const engine =
new ScheduleComparisonEngine();


const result =
engine.compare({

currentSnapshot:{

id:"snapshot-001",

routeId:"route-001",

driverId:"driver-001",

vehicleId:"vehicle-001",

status:"COMPLETED",

capturedAt:
"2026-08-15"

},

historicalRecords:[]

});


if(
result.deviation !== "NO_CHANGE"
){

throw new Error(
"Schedule comparison failed"
);

}


return
"Schedule Comparison Intelligence PASS";


}

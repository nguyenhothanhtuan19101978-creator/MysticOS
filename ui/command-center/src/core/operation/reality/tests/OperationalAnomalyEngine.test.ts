import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalAnomalyEngine
}
from "../engine/OperationalAnomalyEngine";



describe(
"MCK-OPERATION-002.2 Operational Anomaly Intelligence",
()=>{


it(
"detect departure deviation",
()=>{


const engine =
new OperationalAnomalyEngine();



const result =
engine.detectDepartureDeviation(
"MST-03",
"05:20",
"06:00"
);



expect(result)
.not
.toBeNull();



expect(result?.type)
.toBe("DEPARTURE_DELAY");


});


});

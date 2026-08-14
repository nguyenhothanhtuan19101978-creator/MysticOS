import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalPatternDiscoveryEngine
}
from "../engine/OperationalPatternDiscoveryEngine";



describe(
"MCK-OPERATION-004.1 Operational Pattern Discovery Engine",
()=>{


it(
"detect stable operation pattern",
()=>{


const engine =
new OperationalPatternDiscoveryEngine();



const result =
engine.discover([


{

routeId:
"MST-02",

departureTime:
"05:20"

},


{

routeId:
"MST-02",

departureTime:
"05:20"

}


]);



expect(result.length)
.toBe(1);



expect(result[0].patternType)
.toBe(
"STABLE_OPERATION"
);



});


});

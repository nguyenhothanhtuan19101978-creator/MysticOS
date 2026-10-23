import {
 describe,
 it,
 expect
}
from "vitest";


import {
 OperationalRealityStateEngine
}
from "../engine/OperationalRealityStateEngine";



describe(
"MCK-OPERATION-002.1",
()=>{


it(
"detect stable operation",
()=>{


const engine =
new OperationalRealityStateEngine();



const result =
engine.evaluate(
0.95,
0.90,
0.92
);



expect(result)
.toBe("STABLE");


});


});

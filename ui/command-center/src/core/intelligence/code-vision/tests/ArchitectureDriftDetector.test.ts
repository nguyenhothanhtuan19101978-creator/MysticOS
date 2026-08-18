import {
    describe,
    expect,
    it
}
from "vitest";


import {
    ArchitectureDriftDetector
}
from "../drift/ArchitectureDriftDetector";



describe(

"MCK-EYE-INTELLIGENCE-005.3 Architecture Drift",

()=>{


it(

"detects forbidden architecture movement",

()=>{


const detector =
new ArchitectureDriftDetector({


name:
"MysticOS Reality Constitution",


rules:[

{

id:
"R3F-BOUNDARY-001",


name:
"Canvas Boundary",


description:
"DOM cannot enter Reality Canvas",


expectedParent:
"Canvas",


forbiddenChild:
"TempleShell"


}

]


});



const result =
detector.detect({


nodes:[],


edges:[

{

from:
"Canvas",


to:
"TempleShell",


relationship:
"RENDERS"

}

]


});



expect(
result.length
)
.toBe(1);



expect(
result[0].severity
)
.toBe(
"HIGH"
);



});


});
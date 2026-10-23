import {
    describe,
    expect,
    it
}
from "vitest";


import {
    AutonomousArchitectureGuardian
}
from "../guardian/AutonomousArchitectureGuardian";



describe(

"MCK-EYE-INTELLIGENCE-006 Autonomous Architecture Guardian",

()=>{


it(

"protects architecture boundary",

()=>{


const guardian =
new AutonomousArchitectureGuardian();



const report =
guardian.observe({


nodes:[


{

name:"Canvas",

file:"Reality.tsx",

type:"RUNTIME"

},


{

name:"TempleShell",

file:"Temple.tsx",

type:"UI"

}


],


edges:[]


});



expect(
report.state
)
.toBe(
"WARNING"
);



expect(
report.threats.length
)
.toBe(
1
);



});


});
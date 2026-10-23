import {
describe,
expect,
it
}
from "vitest";


import {
ComponentRelationshipScanner
}
from "../component-graph/ComponentRelationshipScanner";


import {
ComponentGraphAnalyzer
}
from "../component-graph/ComponentGraphAnalyzer";



describe(

"MCK-EYE-INTELLIGENCE-005.2 Component Vision",

()=>{


it(

"detects component boundary risk",

()=>{


const scanner =
new ComponentRelationshipScanner();



const graph =
scanner.scan(

"MysticWorld.tsx",

`

export function World(){

return (

<Canvas>

 <TempleShell />

</Canvas>

)

}

`

);



const analyzer =
new ComponentGraphAnalyzer();



const result =
analyzer.detectBoundaryViolation(
graph
);



expect(
result.violation
)
.toBe(true);



});


});
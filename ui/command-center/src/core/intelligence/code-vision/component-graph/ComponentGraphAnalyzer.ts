import type {
ComponentRealityGraph
}
from "./ComponentRealityGraph";



export class ComponentGraphAnalyzer {



detectBoundaryViolation(
graph:ComponentRealityGraph
){


const runtime =
graph.nodes.find(

node =>
node.type==="RUNTIME"

);



const ui =
graph.nodes.find(

node =>
node.type==="UI"

);



return {


violation:
Boolean(
runtime &&
ui
),


message:
runtime && ui

?

"UI component detected inside runtime boundary"

:

"Architecture healthy"


};


}



}
import {
    describe,
    expect,
    it
} from "vitest";


import {
    JSXRefactoringSimulationEngine
} from "../JSXRefactoringSimulationEngine";


import {
    JSXSemanticDependencyGraphBuilder
} from "../JSXSemanticDependencyGraphBuilder";



describe(
"MCK-EYE-INTELLIGENCE-002.8 — Refactoring Simulation Engine",
()=>{


it(
"simulates safe component extraction",
()=>{


const graph =
new JSXSemanticDependencyGraphBuilder()
.build([

{
sourceId:"A",
targetId:"B",
type:"DATA"
},

{
sourceId:"A",
targetId:"C",
type:"DATA"
}

]);



const engine =
new JSXRefactoringSimulationEngine();



const result =
engine.simulate(
graph,
{
sourceId:"A",
action:"EXTRACT_COMPONENT",
confidence:"HIGH",
reason:"fanout",
affectedNodes:[
"B",
"C"
],
safe:true
}
);



expect(
result.valid
)
.toBe(true);



expect(
result.result
)
.toBe("SAFE");



});


});